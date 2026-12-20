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
      scatterAlong: 0,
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
  const scatterDrag = exp(-dt * 1.24);
  const cruise = group.speed * 0.57;
  for (let i = 0; i < count; i++) {
    const f = group.fish[i];
    // Reserve thrust for a startle response even if the fish is already
    // making an ordinary turn in the same direction as its neighbour.
    const maxSpeed = cruise * (1 + 1.21 * f.alarm);
    f.alarm *= drag;
    f.scatterSide *= scatterDrag;
    f.scatterUp *= scatterDrag;
    f.scatterAlong *= scatterDrag;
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

// Split away from the jet axis, not the advancing centre of the sphere.
// A broadside school must also split along its swim lane, or fish would
// only move toward/away from the eye while their silhouettes stayed put.
export function scatter(f, x, y, z, sb, cb, pulse, dt) {
  const dx = x - pulse.center.x,
    dy = y - pulse.center.y,
    dz = z - pulse.center.z;
  const radius2 = pulse.radius * pulse.radius;
  const d2 = dx * dx + dy * dy + dz * dz;
  if (d2 >= radius2 || dt <= 0) return;
  const { forward, origin } = pulse;
  const axial = dx * forward.x + dy * forward.y + dz * forward.z;
  if (
    (x - origin.x) * forward.x +
      (y - origin.y) * forward.y +
      (z - origin.z) * forward.z <=
    0
  )
    return;
  const radialX = dx - axial * forward.x;
  const radialY = dy - axial * forward.y;
  const radialZ = dz - axial * forward.z;
  const force = min(1, pulse.power * (1 - d2 / radius2));
  // Vary the initial escape angle even for fish directly on the axis.
  const tangent = Math.tanh(
    (radialX * sb - radialZ * cb) * 3 + 0.42 * Math.sin(f.phase),
  );
  const lift = Math.tanh(radialY * 2.2 + 0.54 * Math.cos(f.phase));
  const along = Math.tanh(
    (radialX * cb + radialZ * sb) * 2.6 + 0.48 * Math.sin(1.7 * f.phase),
  );
  const burst =
    (dt * force * 3.55) /
    Math.max(1, sqrt(tangent * tangent + along * along + lift * lift));
  f.fleeSide = force * tangent;
  f.fleeUp = force * lift;
  f.alarm = max(f.alarm, force);
  f.scatterSide = clamp(f.scatterSide + burst * tangent, 1.9);
  f.scatterUp = clamp(f.scatterUp + burst * 0.73 * lift, 1.25);
  f.scatterAlong = clamp(f.scatterAlong + burst * along, 1.9);
}

// Track the final centres, including curvature, neighbour separation,
// diver avoidance and scatters. A tangent at the lane centre alone misses
// those lateral and vertical velocities. Pose history is indexed by fish,
// independent of a fish's current slot in the rendering buffers.
export function followVelocity(
  state,
  i,
  p,
  dt,
  speed,
  yaw,
  pitch,
  crab,
  alarm,
  turn,
  beat,
) {
  const k = i * 8;
  const dx = p.x - state[k],
    dy = p.y - state[k + 1],
    dz = p.z - state[k + 2];
  state[k] = p.x;
  state[k + 1] = p.y;
  state[k + 2] = p.z;
  const horizontal2 = dx * dx + dz * dz;
  const d2 = horizontal2 + dy * dy;
  const reset = !dt || d2 > (dt * (speed * 4 + 2.8)) ** 2;
  if (reset) {
    state[k + 3] = yaw;
    state[k + 4] = pitch;
    state[k + 5] = alarm;
    state[k + 6] = turn;
    return;
  }
  const invDt = 1 / dt;
  const velocity = sqrt(d2) * invDt;
  let kick = alarm;
  if (velocity > 0.03) {
    const blend = 1 - exp(-dt * (19 + 16 * alarm));
    // Near vertical, yaw acts as a roll. An almost motionless horizontal
    // projection can flip its bearing by 180 degrees between two frames.
    // Hold the previous heading within 4 degrees of vertical, then ease
    // back to full steering by 18 degrees.
    let yawStep = 0;
    if (horizontal2 > 0.005 * d2) {
      const targetYaw = Math.atan2(-dz, dx) - clamp(crab, 0.12);
      const error = targetYaw - state[k + 3];
      const delta = error - Math.round(error / (2 * Math.PI)) * 2 * Math.PI;
      yawStep = clamp(delta * blend, dt * 9);
      if (horizontal2 < 0.095 * d2) {
        const t = (horizontal2 / d2 - 0.005) / 0.09;
        yawStep *= t * t * (3 - 2 * t);
      }
    }
    const targetPitch = Math.atan2(dy, sqrt(horizontal2));
    const pitchStep = clamp((targetPitch - state[k + 4]) * blend, dt * 7.5);
    state[k + 3] += yawStep;
    state[k + 4] += pitchStep;
    // Drive the fins from the angular speed actually achieved. Raw angle
    // errors grow at lower frame rates. An abrupt dive needs a tail kick
    // too, without applying an asymmetric rudder stroke.
    const yawRate = yawStep * invDt;
    turn = clamp(turn * 0.35 - yawRate * 0.108, 1);
    kick = max(
      kick,
      min(
        1,
        abs(yawRate) * 0.069 +
          abs(pitchStep) * invDt * 0.055 +
          max(0, velocity / speed - 1) * 0.78,
      ),
    );
  }
  const damping = 1 - exp(-12 * dt);
  state[k + 5] += (kick - state[k + 5]) * damping;
  state[k + 6] += (turn - state[k + 6]) * damping;
  // Add strokes as a turn tightens and let the tail coast on a slowdown.
  state[k + 7] +=
    beat *
    dt *
    clamp(0.48 * state[k + 5] + 0.51 * (velocity / speed - 1), 0.71);
}
