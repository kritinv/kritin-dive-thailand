import { Vector3 as V, MathUtils } from "three";
import { createSwimmer } from "../controls/swimming.js";
import { createDiverContact } from "../controls/diver-contact.js";
import { scenicStops } from "../sites/scenic-routes.js";

const { clamp } = MathUtils;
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
    // Ascend on the open side of Hin Pee Wee before crossing the crest.
    [-7, 10.5, -39],
    [-9, 6, -43],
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
  23: [
    // Follow Koh Dok Mai's east wall out around the northern cap. Cross
    // above the shelf and shallow gradually into the western coral garden.
    [39, 15, -42],
    [32, 14, -54],
    [24, 14, -61],
    [14, 12, -66],
    [-10, 11, -68],
    [-29, 9, -55],
    [-38, 6, -37],
    [-42, 5, -13],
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
  42: [
    [0, 19.9, 17],
    [0, 19, 7],
    [0, 16.5, 0.6],
    [1.4, 13, -8],
    [2, 9.8, -15],
    [1.2, 16.4, 0],
    [8, 13, -2.6],
    [8.85, 6, -3.5],
    [15, 10, -6],
  ],
};
function point([x, depth, z]) {
  return new V(x, -depth, z);
}

// Try a direct leg first. Test candidate edges only when the search
// actually visits them, so the mesh collider stays out of the frame loop.
export function plan(start, finish, openings, clear) {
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

export function createTeam(site, floor, collide, nav, order, reefContact) {
  const stops = scenicStops(site, order);
  const portals = (openings[site.index] ?? []).map(point);

  const swimmer = createSwimmer(1.37);
  const guide = { heading: 0, pitch: 0, stroke: swimmer.stroke, speed: 0 };
  const separate = createDiverContact();
  let lead;
  function resolveContact(p, previous, guest, dt) {
    return separate(p, previous, guest, lead, guide, dt);
  }
  // The caller owns the player's movement, camera and animation in slot 1.
  const poses = [guide, null];
  const probe = new V(),
    checked = new V(),
    old = new V(),
    attempted = new V();
  const velocity = new V(),
    water = new V(),
    sheltered = new V(),
    surface = new V(),
    anchor = new V();
  let index,
    count,
    path,
    held,
    watch,
    progress,
    line,
    ready,
    joined,
    waiting,
    look;

  function blocked(p, clearance = 0.68) {
    if (
      p.y < floor(p.x, p.z) + clearance ||
      p.y > 0.22 ||
      reefContact?.contains?.(p) ||
      site.coastBlocked?.(p.x, p.z, 0.5) ||
      (p.y > -2 && nav.underHull?.(p.x, p.z))
    )
      return true;
    checked.copy(p);
    collide(checked);
    return checked.distanceToSquared(p) > 1e-10;
  }
  function clear(
    from,
    to,
    clearance = 0.71,
    sampleStep = portals.length ? 0.24 : 0.45,
  ) {
    const distance = from.distanceTo(to);
    // After a slide along a wall, the next stroke can hit an obstruction
    // closer than the first graph sample. Check that departure separately.
    if (
      distance > 0.04 &&
      blocked(probe.lerpVectors(from, to, 0.04 / distance), clearance)
    )
      return false;
    const n = Math.ceil(distance / sampleStep);
    for (let i = 1; i <= n; i++)
      if (blocked(probe.lerpVectors(from, to, i / n), clearance)) return false;
    return true;
  }

  // A marker can sit on the subject or below a colony's crown. Prefer
  // water directly above it. Under an overhang, try the sides instead.
  for (const stop of stops) {
    const p = stop.position;
    if (!blocked(p, 0.74)) continue;
    search: for (let step = 1; step <= 8; step++) {
      const r = 0.26 * step;
      probe.set(p.x, p.y + r, p.z);
      if (!blocked(probe, 0.74)) {
        p.copy(probe);
        break;
      }
      for (let i = 0; i < 8; i++) {
        const h = (i * Math.PI) / 4;
        probe.set(p.x + r * sin(h), p.y, p.z + r * cos(h));
        if (!blocked(probe, 0.74)) {
          p.copy(probe);
          break search;
        }
      }
    }
  }

  function reset() {
    index = count = held = watch = joined = 0;
    path = [];
    progress = Infinity;
    ready = false;
    waiting = true;
    line = null;
    // Face the boarding platform from the port side of the stern.
    look = (nav.yaw ?? 0) + 0.54;
    swimmer.reset(look, 0.87);
    guide.heading = look;
    guide.pitch = 0.87;
    guide.speed = 0;
  }
  reset();

  function beginDescent(p) {
    waiting = false;
    // Keep the guide near the mooring when present. At sites without a
    // line or after a boat trip, make a short free descent at the entry.
    const [x, z] = nav.buoy ?? [Infinity, Infinity];
    const byLine =
      [6, 10, 11, 40].includes(site.index) &&
      hypot(x - 0.82 - p.x, z + 15.5 - p.z) < 5;
    const depth = byLine
      ? site.index === 6
        ? 13
        : site.index === 40
          ? 14
          : 17
      : 3.8;
    for (let d = depth; d > 1; d -= 1) {
      const end = byLine ? new V(x - 0.82, -d, z + 15.5) : new V(p.x, -d, p.z);
      if (clear(p, end)) {
        line = end;
        break;
      }
    }
  }
  function recover(p, end) {
    // A cross-current can wedge the guide under a lip. Try a short back
    // kick or a side step before resuming the route. Departure probes
    // use the swimmer's actual clearance when already touching the bed.
    const exits = [];
    for (const axis of ["x", "z", "y"]) {
      for (const sign of [-1, 1]) {
        for (const distance of [2.4, 1.2, 0.45]) {
          const q = p.clone();
          q[axis] += distance * sign;
          if (clear(p, q, 0.68, 0.06)) {
            exits.push(q);
            break;
          }
        }
      }
    }
    if (!exits.length) return [];
    return plan(p, end, [...exits, ...portals], (from, to) =>
      from === p ? exits.includes(to) : clear(from, to),
    );
  }
  function route(p, dt, time, aboard) {
    if (!ready) {
      ready = true;
      anchor.copy(p);
      if (p.y < -1.1) {
        waiting = false;
        swimmer.reset(look);
      }
    }
    if (waiting) {
      if (!aboard) joined += dt;
      if (joined < 6) {
        // Tread water off the port quarter, leaving the stern open for
        // the player's stride. No dependence on the player's heading.
        const h = nav.yaw ?? 0;
        const dx = -0.45 * sin(time * 0.39),
          dz = 0.39 * cos(time * 0.41);
        surface.set(
          anchor.x + dx * cos(h) - dz * sin(h),
          0.09 + 0.04 * sin(time * 1.57),
          anchor.z + dx * sin(h) + dz * cos(h),
        );
        return surface;
      }
      beginDescent(p);
    }
    if (line) {
      if (p.y <= line.y + 0.42 || hypot(line.x - p.x, line.z - p.z) > 5)
        line = null;
      else return line;
    }
    if (held > 0 || index === stops.length) {
      held = max(0, held - dt);
      return stops[index - 1].position;
    }
    const stop = stops[index];
    const end = stop.position;
    const scenic = stop.yaw !== undefined;
    if (
      p.distanceToSquared(end) < (scenic ? 0.95 : 2.2) ** 2 &&
      clear(p, end)
    ) {
      index++;
      if (stop.landmark !== null) count++;
      held =
        (scenic ? 8.3 : 4.6) +
        1.63 * (1 + sin(3.7 * index + (site.index ?? 0)));
      look = stop.yaw ?? swimmer.heading;
      path = [];
      progress = Infinity;
      watch = 0;
      return end;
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
      if (!path.length) path = recover(p, end);
      if (!path.length) path = [end];
      progress = Infinity;
      watch = 0;
    }
    return path[0];
  }

  function swim(p, goal, dt, current, time, regroup) {
    const s = swimmer;
    const dist = p.distanceTo(goal);
    // Reducing the free-stream flow near the bottom leaves room to turn
    // out from under a coral shelf instead of pinning a fin against it.
    const bedClearance = p.y - floor(p.x, p.z);
    if (bedClearance < 2.5 && !waiting)
      current = sheltered
        .copy(current)
        .multiplyScalar(MathUtils.smoothstep(bedClearance, 0.42, 2.5));
    const pace = 1.06 + max(0, current.length() - 0.38) * 1.3;
    const resting = (held > 0 || index === stops.length) && dist < 0.83;
    velocity
      .subVectors(goal, p)
      .multiplyScalar(1.13)
      .clampLength(0, waiting ? 0.37 : line ? 0.63 : pace * 0.83);
    // Rise early if a steep face interrupts a diagonal approach.
    if (!waiting && dist > 1 && bedClearance < 2.7) {
      const bed = max(
        floor(p.x, p.z),
        floor(p.x + velocity.x * 1.4, p.z + velocity.z * 1.4),
      );
      const margin = dist > 3 && reefContact ? 1.8 : 0.92;
      if (bed + margin > p.y)
        velocity.y = max(velocity.y, min(0.72, bed + margin + 0.25 - p.y));
    }
    velocity.sub(current);
    const h = s.heading;
    const horizontal = hypot(velocity.x, velocity.z);
    const yaw =
      regroup && !resting
        ? bearing(regroup.x - p.x, regroup.z - p.z)
        : waiting || resting
          ? look + (waiting ? 0.46 : 0.22) * sin(time * 0.67)
          : horizontal > 0.13
            ? bearing(velocity.x, velocity.z)
            : h;
    // Allow the same breath cycle as the player during a hover.
    if (resting && Math.abs(velocity.y) < 0.14) velocity.y = 0;
    const forward = velocity.x * sin(h) - velocity.z * cos(h);
    const across =
      velocity.x * cos(h) + velocity.z * sin(h) - 0.45 * s.stroke.turn;
    old.copy(p);
    s.step(
      p,
      dt,
      yaw,
      resting
        ? (stops[index - 1].pitch ?? -0.34) + 0.08 * sin(0.9 * time)
        : clamp(velocity.y * 0.6, -0.51, 0.48),
      clamp(forward / (pace * (forward < 0 ? 0.46 : 0.92)), -0.77, 1),
      clamp(across / (pace * 0.52), -0.94, 0.94),
      clamp(velocity.y / (pace * 0.82), -0.96, 0.96),
      pace,
      current,
    );
    // Keep the normal stroke and turn animation while holding station. A
    // returning diver can aim at one stable point even in a strong flow.
    if (regroup) p.copy(old);
    else nav.clearHull?.(p, old, dt, pace);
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

    guide.heading = s.heading;
    guide.pitch = s.pitch;
    guide.speed = s.velocity.length();
  }
  function step(
    dt,
    time,
    positions,
    _selected,
    current = water,
    _heading,
    aboard = positions[1].y > 0.25,
    waitingForPlayer = false,
  ) {
    const p = positions[0];
    lead = p;
    const n = max(1, Math.ceil(dt * 30));
    for (let k = 1; k <= n; k++) {
      const t = time - dt + (dt * k) / n;
      const regroup = waitingForPlayer && !aboard ? positions[1] : null;
      const goal = regroup ? p : route(p, dt / n, t, aboard);
      swim(p, goal, dt / n, current, t, regroup);
    }
    return poses;
  }
  return {
    portals,
    resolveContact,
    stops,
    clear,
    blocked,
    get index() {
      return index;
    },
    get holding() {
      return held > 0 || index === stops.length;
    },
    step,
    reset,
    get target() {
      return order[min(count, order.length - 1)];
    },
    get count() {
      return count;
    },
    get complete() {
      return index === stops.length;
    },
  };
}
