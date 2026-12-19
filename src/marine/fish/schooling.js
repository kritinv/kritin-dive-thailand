// Neighbour interactions are evaluated in a moving frame along the reef.
// The longitudinal ordering bounds the search even in a 10,000-fish ribbon.
// Keep individual steering state separate from the shared route so an
// alarm can spread through one part of a shoal while the rest keeps feeding.
import { generator } from "../../environment/terrain.js";
const { min, max, abs, exp, sqrt } = Math;
const clamp = (n, r) => max(-r, min(r, n));

export function formSchool(fish, radius, spread, speed, cadence, seed, ribbon) {
  const rng = generator(
    Math.imul(81371, Math.round(fish[0].phase * 673 + seed * 729)),
  );
  // Allocate each moving body in its final shape. Extending 60,000
  // records one property at a time spills the steering fields out of line.
  for (let index = 0; index < fish.length; index++) {
    const f = fish[index];
    fish[index] = {
      index,
      size: f.size,
      phase: f.phase,
      along: f.along,
      side: f.side,
      up: f.up,
      alongM: f.along * radius,
      sway: 0,
      heave: 0,
      surge: 0,
      vSide: 0,
      vUp: 0,
      vAlong: 0,
      targetSide: 0,
      targetUp: 0,
      targetAlong: 0,
      alarm: 0,
      scatterSide: 0,
      scatterUp: 0,
      fleeSide: 0,
      fleeUp: 0,
      dart: 0,
      dip: 0,
      thrust: 0,
      until: -Infinity,
    };
  }
  const ordered = fish.slice().sort((a, b) => a.along - b.along);
  const margin =
    spread > 0 ? min(0.44, 0.25 * spread) : min(0.21, 0.24 * fish[0].size);
  return {
    fish,
    ordered,
    speed,
    margin,
    wander: 0,
    climb: 0,
    cadence,
    seed,
    ribbon,
    rng,
    last: null,
    next: -Infinity,
  };
}

function decide(group, time, count) {
  const { ordered, margin, speed, cadence, rng } = group;
  for (let i = 0; i < ordered.length; i++) {
    const f = ordered[i];
    if (f.index >= count) continue;
    if (time >= f.until) {
      // Short, irregular choices followed by a longer coast. The smaller
      // planktivores reconsider their direction more frequently.
      const burst = rng() < 0.24;
      const extent = burst ? 1 : 0.36;
      f.dart = (rng() * 2 - 1) * extent;
      f.dip = (rng() * 2 - 1) * extent;
      f.thrust = (rng() * 2 - 1) * extent;
      f.until =
        time + ((burst ? 0.22 : 0.6) + rng() * (burst ? 0.49 : 1.36)) / cadence;
    }
    let side = 0,
      up = 0,
      along = 0,
      weight = 0;
    const space = 0.78 * f.size + 0.036;
    const reach = space * 4 + 0.12;
    const reach2 = reach * reach;
    const right = f.side + f.sway;
    const above = f.up + f.heave;
    const ahead = f.alongM + f.surge;
    const end = min(i + 7, ordered.length);
    for (let j = max(i - 6, 0); j < end; j++) {
      const o = ordered[j];
      if (o === f || o.index >= count) continue;
      const ds = right - o.side - o.sway;
      const dy = above - o.up - o.heave;
      const dx = ahead - o.alongM - o.surge;
      const d2 = ds * ds + dy * dy + dx * dx;
      if (d2 > reach2) continue;
      const d = sqrt(d2) + 1e-6;
      const w = 1 - d / reach;
      const k = (d < space ? (2.85 * (space - d)) / d : -0.072) * w;
      // Repulsion at body range, cohesion farther out, with alignment
      // to nearby velocity and a stronger response to a fleeing neighbour.
      side += k * ds + w * (o.sway * 0.43 + 0.24 * o.vSide + 0.77 * o.fleeSide);
      up += k * dy + w * (o.heave * 0.43 + 0.24 * o.vUp + 0.72 * o.fleeUp);
      along += k * dx + w * (o.surge * 0.42 + 0.24 * o.vAlong);
      f.alarm = max(f.alarm, w * max(abs(o.fleeSide), abs(o.fleeUp)));
      weight += w;
    }
    const norm = 1 / max(1, weight);
    f.targetSide = clamp(
      side * norm + margin * (f.dart + 0.53 * group.wander) + f.fleeSide * 0.21,
      margin,
    );
    f.targetUp = clamp(
      up * norm +
        margin * (0.65 * f.dip + 0.24 * group.climb) +
        f.fleeUp * 0.17,
      margin * 0.68,
    );
    f.targetAlong = clamp(
      along * norm + margin * f.thrust * 1.31,
      min(margin * 1.68, speed * 0.62),
    );
  }
}

export function steerSchool(group, time, count) {
  const dt = group.last === null ? 0 : min(0.13, max(0, time - group.last));
  if (group.last === null || time < group.last || time - group.last > 0.6)
    group.next = -Infinity;
  group.last = time;
  if (time >= group.next) {
    decide(group, time, count);
    group.next = time + 0.096 + 0.061 * group.rng();
  }
  if (!dt) return 0;
  const response = 2.4 + 1.93 * group.cadence;
  const blend = 1 - exp(-dt * response * 1.93);
  const drag = exp(-dt * 3.16);
  const scatterDrag = exp(-dt * 1.18);
  const cruise = group.speed * 0.57;
  for (let i = 0; i < count; i++) {
    const f = group.fish[i];
    // Reserve thrust for a startle response even if the fish is already
    // making an ordinary turn in the same direction as its neighbour.
    const maxSpeed = cruise * (1 + 1.21 * f.alarm);
    f.alarm *= drag;
    f.scatterSide *= scatterDrag;
    f.scatterUp *= scatterDrag;
    f.vSide +=
      (clamp(response * (f.targetSide - f.sway), maxSpeed) - f.vSide) * blend;
    f.vUp +=
      (clamp(response * (f.targetUp - f.heave), maxSpeed * 0.68) - f.vUp) *
      blend;
    f.vAlong +=
      (clamp(response * (f.targetAlong - f.surge), maxSpeed) - f.vAlong) *
      blend;
    f.sway += f.vSide * dt;
    f.heave += f.vUp * dt;
    f.surge += f.vAlong * dt;
    f.fleeSide *= drag;
    f.fleeUp *= drag;
  }
  return dt;
}

// Advance a school clock even outside the frustum. This makes a foraging
// stop or a burst of speed persist when the camera turns away. Routed
// ribbons retain a single clock across their independently culled segments.
export function cruiseClock(group, time, feeding) {
  if (group.ribbon) return time;
  if (group.cruiseAt == null || time < group.cruiseAt) {
    group.cruiseAt = group.travel = time;
    group.rate = 1;
    group.changeAt = time;
  }
  if (time >= group.changeAt) {
    const rest = feeding && group.rng() < 0.38;
    group.targetRate = rest
      ? 0.08 + group.rng() * 0.22
      : 0.73 + group.rng() * 0.63;
    group.changeAt =
      time + (rest ? 0.58 : 1.25) + group.rng() * (rest ? 1.88 : 3.34);
    group.targetDrift = group.rng() * 2 - 1;
    group.targetClimb = group.rng() * 2 - 1;
  }
  const dt = time - group.cruiseAt;
  group.cruiseAt = time;
  const smooth = 1 - exp(-dt * (0.84 + group.cadence));
  group.rate += (group.targetRate - group.rate) * smooth;
  group.wander += (group.targetDrift - group.wander) * smooth;
  group.climb += (group.targetClimb - group.climb) * smooth;
  group.travel += dt * group.rate;
  return group.travel;
}

// Project an expanding front into the fish's frame. Near its centre the
// initial phase breaks ties, splitting the school in both directions.
export function scatter(f, x, y, z, sb, cb, pulse, dt) {
  const dx = x - pulse.center.x,
    dy = y - pulse.center.y,
    dz = z - pulse.center.z;
  const d2 = (dx * dx + dy * dy + dz * dz) / (pulse.radius * pulse.radius);
  if (d2 >= 1 || dt <= 0) return;
  const force = pulse.power * (1 - d2);
  const tangent = Math.tanh((dx * sb - dz * cb) * 3 + 0.69 * Math.sin(f.phase));
  const lift = Math.tanh(dy * 2 + 0.31 * Math.cos(f.phase));
  f.fleeSide = force * tangent;
  f.fleeUp = force * lift;
  f.alarm = max(f.alarm, force);
  f.scatterSide += dt * force * 2.8 * tangent;
  f.scatterUp += dt * force * 1.8 * lift;
}
