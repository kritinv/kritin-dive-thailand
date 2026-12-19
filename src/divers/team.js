import { Vector3 as V, MathUtils } from "three";
import { createSwimmer } from "../controls/swimming.js";

const { clamp, smoothstep } = MathUtils;
const { sin, cos, hypot, min, max, atan2 } = Math;
const bearing = (x, z) => atan2(x, -z);

// Extra visibility graph vertices on each side of narrow openings.
// These are model-space waypoints in metres, not real dive instructions.
const openings = {
  3: [
    [-33, 20, -35],
    [9, 24, -36],
    [9, 24, -6],
    [9, 21, -6],
    [0, 18, -6],
    [0, 18, 8],
    [0, 18, -8],
    [0, 11, 13],
    [0, 11, -10],
  ],
  7: [
    [-24, 18, -6],
    [-16, 18, -6],
    [-16, 5, -6],
    [-23, 12, -6],
    [-25, 6, -6],
  ],
  9: [
    [0, 16, 0],
    [1, 16, 0],
    [1, 16, -5],
    [0, 14, -25],
    [0, 12, -25],
    [14, 14, -25],
    [14, 15, 0],
    [1, 13, 0],
    [0, 17, -17],
    [0, 17, -15],
    [0, 24, 38],
    [0, 24, 29],
    [0, 24, 17],
    [0, 18, 32],
    [0, 16, 39],
    [0, 13, 0],
    [15, 20, 27],
  ],
  10: [
    [-5, 18.6, -29.45],
    [-5, 15.55, -25.15],
    [5, 18.6, -29.45],
    [5, 15.55, -25.15],
    [-5, 15.55, -29.45],
    [5, 15.55, -29.45],
    [0, 26, 27],
    [0, 20, 27],
    [0, 26, -13],
    [0, 20, -13],
    [0, 16, -13],
    [0, 16, -20],
    [0, 19, -20],
    [0, 19, -34],
    [0, 16, -34],
    [0, 12, -34],
    [8, 15, -26],
    [-8, 15, -26],
    [8, 19, -29],
    [-8, 19, -29],
  ],
  11: [
    [0, 19.5, 19],
    [0, 19.5, 14],
    [0, 26, 14],
    [0, 21, 14],
    [0, 26, -14],
    [0, 20, -14],
    [0, 17, -10],
    [0, 17, 4],
    [0, 21, -6],
    [0, 26, -6],
    [5, 17, -3],
    [-5, 17, -3],
  ],
  40: [
    [1, 21, -28],
    [1, 21, -18],
    [1, 21, -10],
    [1, 21, 1],
    [1, 21, 12],
    [1, 21, 20],
    [1, 21, 28],
    [1, 15, -18],
    [1, 15, 1],
    [1, 15, 20],
    [7, 21, 1],
    [7, 21, 20],
    [7, 21, -18],
  ],
};
function point([x, depth, z]) {
  return new V(x, -depth, z);
}

// Try a direct leg first. Test candidate edges only when the search
// actually visits them, so the mesh collider stays out of the frame loop.
function plan(start, finish, openings, clear) {
  const nodes = [finish, ...openings];
  const mid = start.clone().lerp(finish, 0.5);
  const side = new V(finish.z - start.z, 0, start.x - finish.x).normalize();
  for (const d of [max(1, -mid.y * 0.6), 3, 0.93]) {
    for (const p of [start, mid, finish]) nodes.push(new V(p.x, -d, p.z));
  }
  for (const width of [5, 12, 26, 45, 75])
    for (const sign of [-1, 1]) {
      const p = mid.clone().addScaledVector(side, width * sign);
      nodes.push(p, new V(p.x, -3, p.z), new V(p.x, -0.96, p.z));
    }
  const visited = new Set(),
    pending = [];
  function expand(p, dist, prev) {
    visited.add(p);
    for (const next of nodes) {
      if (visited.has(next)) continue;
      const g = dist + p.distanceTo(next);
      pending.push({ p: next, g, f: g + 1.23 * next.distanceTo(finish), prev });
    }
  }
  expand(start, 0, { p: start });
  while (pending.length) {
    let best = 0;
    for (let i = 1; i < pending.length; i++)
      if (pending[i].f < pending[best].f) best = i;
    const v = pending[best];
    pending[best] = pending[pending.length - 1];
    pending.pop();
    if (visited.has(v.p) || !clear(v.prev.p, v.p)) continue;
    if (v.p === finish) {
      const path = [];
      for (let cursor = v; cursor.prev; cursor = cursor.prev)
        path.unshift(cursor.p);
      return path;
    }
    expand(v.p, v.g, v);
  }
  return [];
}

export function createTeam(site, floor, collide, nav, order) {
  const goals = order.map((i) => point(site.points[i].slice(1)));
  // Pass above the stern cannon. Its chart marker sits on the breech.
  if (site.index === 11 && order.includes(3)) goals[order.indexOf(3)].y = -20.2;
  const portals = (openings[site.index] ?? []).map(point);
  const heading = (nav.yaw ?? 0) + Math.PI;
  const pilots = Array.from({ length: 5 }, (_, i) => {
    const swimmer = createSwimmer(i * 1.13);
    return {
      swimmer,
      heading,
      pitch: 0,
      speed: 0,
      stroke: swimmer.stroke,
      goal: new V(),
      trail: [],
      scan: 0,
      catchup: [],
      retry: 0,
    };
  });
  const probe = new V(),
    checked = new V(),
    old = new V(),
    velocity = new V(),
    delta = new V(),
    attempted = new V();
  let count, path, held, watch, progress, previous, line;

  function blocked(p, clearance = 0.68) {
    if (
      p.y < floor(p.x, p.z) + clearance ||
      p.y > 0.22 ||
      site.coastBlocked?.(p.x, p.z, 0.5) ||
      (p.y > -2 && nav.underHull?.(p.x, p.z))
    )
      return true;
    checked.copy(p);
    collide(checked);
    return checked.distanceToSquared(p) > 1e-10;
  }
  function clear(from, to) {
    const n = Math.ceil(from.distanceTo(to) / (portals.length ? 0.24 : 0.45));
    for (let i = 1; i <= n; i++)
      if (blocked(probe.lerpVectors(from, to, i / n), 0.71)) return false;
    return true;
  }
  function reset() {
    count = held = watch = 0;
    previous = -1;
    path = [];
    progress = Infinity;
    // A guided start at a buoy follows its line first. Probe the full
    // descent so a mast or projecting ledge can shorten this first leg.
    line = null;
    if (nav.buoy && [6, 10, 11, 40].includes(site.index)) {
      const [x, z] = nav.buoy;
      const top = new V(x - 0.82, -3.8, z + 15.5);
      const depth = site.index === 6 ? 13 : site.index === 40 ? 14 : 17;
      for (let d = depth; d >= 5; d--) {
        const endpoint = new V(top.x, -d, top.z);
        if (clear(top, endpoint)) {
          line = endpoint;
          break;
        }
      }
    }
    const heading = (nav.yaw ?? 0) + Math.PI;
    for (const [i, p] of pilots.entries()) {
      p.swimmer.reset(heading);
      p.swimmer.stroke.phase = i * 1.32;
      p.heading = heading;
      p.pitch = p.speed = p.scan = 0;
      p.trail.length = p.catchup.length = p.retry = 0;
    }
  }
  reset();

  function route(p, dt, manual) {
    if (line) {
      if (
        manual ||
        hypot(line.x - p.x, line.z - p.z) > 5 ||
        p.y <= line.y + 0.6
      )
        line = null;
      else return line;
    }
    const end = goals[min(count, goals.length - 1)];
    if (count === goals.length) return end;
    if (p.distanceToSquared(end) < 2.2 ** 2 && clear(p, end)) {
      count++;
      held = 2.8;
      path = [];
      progress = Infinity;
      watch = 0;
      return end;
    }
    if (manual) return end;
    if (held > 0) {
      held -= dt;
      return goals[count - 1];
    }
    if (
      path.length > 1 &&
      p.distanceToSquared(path[0]) < 0.65 ** 2 &&
      clear(p, path[1])
    ) {
      path.shift();
      progress = Infinity;
    }
    if (path.length && p.distanceTo(path[0]) < progress - 0.28) {
      watch = 0;
      progress = p.distanceTo(path[0]);
    }
    watch += dt;
    if (!path.length || watch > 4) {
      path = clear(p, end) ? [end] : plan(p.clone(), end, portals, clear);
      if (!path.length) path = [end];
      progress = Infinity;
      watch = 0;
    }
    return path[0];
  }

  function follow(i, positions, guide, time, h) {
    const pilot = pilots[i],
      p = positions[i],
      head = positions[guide],
      trail = pilots[guide].trail;
    if (time < pilot.scan) return;
    pilot.scan = time + 0.23;
    const separated = p.distanceToSquared(head) > 81;
    if (!separated || clear(p, head)) pilot.catchup.length = 0;
    else if (time > pilot.retry) {
      pilot.catchup = plan(p.clone(), head.clone(), portals, clear);
      pilot.retry = time + 8;
    }
    while (
      pilot.catchup.length &&
      p.distanceToSquared(pilot.catchup[0]) < 0.6 ** 2
    )
      pilot.catchup.shift();
    if (pilot.catchup.length) {
      pilot.goal.copy(pilot.catchup[0]);
      return;
    }
    const offset = (i <= 2 ? 2.5 : 5.1) + 0.23 * sin(0.31 * time + i);
    let length = 0;
    const goal = pilot.goal.copy(head);
    for (let k = trail.length - 1; k >= 0; k--) {
      const distance = goal.distanceTo(trail[k]);
      if (length + distance > offset) {
        goal.lerp(trail[k], (offset - length) / distance);
        break;
      }
      goal.copy(trail[k]);
      length += distance;
    }
    if (length < 0.1 && trail.length < 3) {
      goal.x -= sin(h) * offset;
      goal.z += cos(h) * offset;
    }
    const spread = (i % 2 ? 1 : -1) * (1.42 + 0.26 * sin(0.66 * time + i));
    delta.set(
      goal.x + cos(h) * spread,
      goal.y + 0.27 * sin(0.45 * time + i),
      goal.z + sin(h) * spread,
    );
    if (clear(goal, delta) && clear(p, delta)) goal.copy(delta);
    else if (!clear(p, goal)) {
      // Follow the actual path around blind corners, in single file.
      for (let k = trail.length - 1; k >= 0; k -= 4) {
        if (clear(p, trail[k])) {
          goal.copy(trail[k]);
          break;
        }
      }
    }
  }

  function swim(i, positions, dt, current) {
    const pilot = pilots[i],
      s = pilot.swimmer,
      p = positions[i];
    const dist = p.distanceTo(pilot.goal);
    const pace =
      (i === 0 ? 1.06 : dist > 5 ? 1.58 : 1.24) +
      max(0, current.length() - 0.38) * 1.3;
    velocity
      .subVectors(pilot.goal, p)
      .multiplyScalar(1.13)
      .clampLength(0, pace * 0.83);
    if (i !== 0)
      for (let j = 0; j < positions.length; j++) {
        if (i === j) continue;
        delta.subVectors(p, positions[j]);
        const d = delta.length();
        if (d < 1.85)
          velocity.addScaledVector(
            delta,
            ((1 - smoothstep(d, 0.52, 1.85)) * 0.84) / max(d, 0.05),
          );
      }
    // Rise early when a companion cuts inside a bend or a slope blocks
    // a diagonal step between two clearance probes on the guide's leg.
    if (i || (dist > 1 && p.y < floor(p.x, p.z) + 0.87)) {
      const bed = max(
        floor(p.x, p.z),
        floor(p.x + velocity.x, p.z + velocity.z),
      );
      if (bed + 0.92 > p.y)
        velocity.y = max(velocity.y, min(0.72, bed + 1.17 - p.y));
    }
    velocity.sub(current);
    const h = s.heading;
    const horizontal = hypot(velocity.x, velocity.z);
    const yaw = horizontal > 0.13 ? bearing(velocity.x, velocity.z) : h;
    const forward = velocity.x * sin(h) - velocity.z * cos(h);
    const across =
      velocity.x * cos(h) + velocity.z * sin(h) - 0.45 * s.stroke.turn;
    old.copy(p);
    s.step(
      p,
      dt,
      yaw,
      clamp(velocity.y * 0.6, -0.51, 0.48),
      clamp(forward / (pace * (forward < 0 ? 0.46 : 0.92)), -0.77, 1),
      clamp(across / (pace * 0.52), -0.94, 0.94),
      clamp(velocity.y / (pace * 0.82), -0.96, 0.96),
      pace,
      current,
    );
    nav.clearHull?.(p, old, dt, pace);
    if (blocked(p)) {
      attempted.copy(p);
      p.copy(old);
      for (const axis of ["y", "x", "z"]) {
        p[axis] = attempted[axis];
        if (blocked(p)) {
          p[axis] = old[axis];
          s.velocity[axis] = 0;
        }
      }
    }
    pilot.heading = s.heading;
    pilot.pitch = s.pitch;
    pilot.speed = s.velocity.length();
  }

  function step(dt, time, positions, selected, current, playerHeading) {
    const manual = selected === 0;
    const target = route(positions[0], dt, manual);
    const lead = pilots[0];
    lead.goal.copy(target);
    if (
      selected > 0 &&
      positions[0].distanceToSquared(positions[selected]) > 225
    )
      lead.goal.copy(positions[0]);
    // Ease off when the last pair queues behind a narrow doorway. Keep
    // some forward motion so the guide never plugs the exit.
    if (
      selected === -1 &&
      positions.some((p) => p.distanceToSquared(positions[0]) > 100)
    )
      lead.goal.sub(positions[0]).clampLength(0, 0.24).add(positions[0]);
    for (let i = 0; i < 5; i++) {
      const pilot = pilots[i],
        p = positions[i];
      if (i === 0 || i === selected) {
        const trail = pilot.trail;
        if (!trail.length || trail.at(-1).distanceToSquared(p) > 0.45 ** 2) {
          if (trail.length && trail.at(-1).distanceToSquared(p) > 36)
            trail.length = 0;
          if (trail.length > 50) trail.shift();
          trail.push(p.clone());
        }
      }
      if (i === selected) {
        pilot.heading = playerHeading;
        pilot.speed = 0;
        continue;
      }
      if (i === previous) {
        pilot.swimmer.reset(pilot.heading);
        pilot.scan = 0;
        if (!i) path = [];
      }
      if (i) {
        const guide = selected > 0 && i === (selected % 4) + 1 ? selected : 0;
        follow(i, positions, guide, time, pilots[guide].heading);
      }
      swim(i, positions, dt, current);
    }
    previous = selected;
    return pilots;
  }
  return {
    step,
    reset,
    get target() {
      return order[min(count, order.length - 1)];
    },
    get count() {
      return count;
    },
    get complete() {
      return count === order.length;
    },
  };
}
