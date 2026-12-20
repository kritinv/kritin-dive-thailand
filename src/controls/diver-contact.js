import { MathUtils, Vector3 } from "three";

// The rig's origin is the mask. Keep a rounded volume at the mask,
// shoulders and tank, hips, knees, then the softer end of the fins.
// Each pair is [distance aft, radius] in metres at the game's 1.65 m scale.
const body = [
  [0, 0.24],
  [0.34, 0.38],
  [0.74, 0.34],
  [1.13, 0.27],
  [1.51, 0.24],
  [1.84, 0.19],
];

function aft(out, { heading, pitch }) {
  const horizontal = Math.cos(pitch);
  return out.set(
    -Math.sin(heading) * horizontal,
    -Math.sin(pitch),
    Math.cos(heading) * horizontal,
  );
}

// Frame the whole kick with a fixed envelope. Following the actual toes
// would pitch the camera on every stroke. The arm is collision tested by
// the caller before we decide how far down to look.
export function chaseArm(out, chase, heading, trim, aspect, depth) {
  const profile = Math.abs(Math.sin(chase - trim));
  const submerged = MathUtils.smoothstep(depth, 0.08, 2.2);
  const wide = MathUtils.smoothstep(aspect, 0.68, 1.38);
  const shoulder = 0.59 * submerged * wide;
  // Leave room either side of the blade sweep on narrow phone screens.
  const portrait = 1 - MathUtils.smoothstep(aspect, 0.4, 0.87);
  const arm =
    3.6 +
    0.53 * profile +
    submerged * (-0.08 + 0.23 * profile + 1.18 * portrait);
  let y = 1.04 * Math.cos(chase) - arm * Math.sin(chase);
  let z = 1.04 * Math.sin(chase) + arm * Math.cos(chase);
  // Swing the lens back along its arc when it meets the surface. Simply
  // clipping the height puts it at the ankles when the player looks down.
  if (depth >= 0 && y > depth - 0.13) {
    const ceiling = depth - 0.13;
    z = Math.sqrt(Math.max(0, z * z + y * y - ceiling * ceiling));
    y = ceiling;
  }
  const c = Math.cos(heading),
    s = Math.sin(heading);
  out.set(shoulder * c - z * s, y, shoulder * s + z * c);
  return shoulder;
}

// The eye can be well clear of the head and still inside the kick. Use a
// swept capsule so the view doesn't toggle as individual fins move.
export function clearsKick(eye, player, pose) {
  const reach = eye.distanceToSquared(player);
  if (reach < 1.6 ** 2) return false;
  if (reach > 3.1 ** 2) return true;
  const aft =
    (eye.z - player.z) * Math.cos(pose.heading) -
    (eye.x - player.x) * Math.sin(pose.heading);
  const along =
    aft * Math.cos(pose.pitch) - (eye.y - player.y) * Math.sin(pose.pitch);
  const closest = MathUtils.clamp(along, 0, 2.05);
  return reach - closest * (2 * along - closest) > 1.05 ** 2;
}

// Try a shoulder view along the wall before moving the lens into the
// diver. Every candidate, including an eased return, follows a tested ray.
export function createChaseOrbit(blocked) {
  const point = new Vector3(),
    offset = new Vector3(),
    candidate = new Vector3();
  let swing = 0;
  function trace(eye, player, arm, angle) {
    const c = Math.cos(angle),
      s = Math.sin(angle);
    offset.set(arm.x * c + arm.z * s, arm.y, arm.z * c - arm.x * s);
    eye.copy(player);
    for (let i = 1; i <= 19; i++) {
      point.copy(player).addScaledVector(offset, i / 19);
      if (blocked(point)) break;
      eye.copy(point);
    }
    return eye.distanceToSquared(player);
  }
  return function orbit(eye, player, arm, pose, dt) {
    if (!dt || player.y > 0) swing = 0;
    let best = trace(eye, player, arm, 0),
      goal = 0;
    const room = Math.min(3.4 ** 2, arm.lengthSq() * 0.94 ** 2);
    if (player.y <= 0 && best < room && arm.x ** 2 + arm.z ** 2 > 1) {
      const side = swing < 0 ? -1 : 1;
      // In a small alcove a side view can be safe even if it is a
      // little shorter than the ray straight through the blades.
      if (!clearsKick(eye, player, pose)) best = 0;
      for (const step of [0.58, -0.58, 1.13, -1.13]) {
        const angle = side * step;
        const reach = trace(candidate, player, arm, angle);
        if (reach <= best + 1e-5 || !clearsKick(candidate, player, pose))
          continue;
        best = reach;
        goal = angle;
        eye.copy(candidate);
        if (best >= room) break;
      }
    }
    if (dt > 0 && goal !== swing) {
      const angle = MathUtils.damp(swing, goal, 8, dt);
      if (Math.abs(angle - goal) > 0.002) {
        trace(candidate, player, arm, angle);
        if (clearsKick(candidate, player, pose)) {
          eye.copy(candidate);
          goal = angle;
        }
      }
    }
    swing = goal;
    return swing;
  };
}

export function frameFins(target, eye, diver, pose, shoulder, fov) {
  const c = Math.cos(pose.heading),
    s = Math.sin(pose.heading);
  target.x += shoulder * 0.48 * c;
  target.z += shoulder * 0.48 * s;
  const dx = target.x - eye.x,
    dz = target.z - eye.z;
  const distance = Math.hypot(dx, dz);
  if (distance < 0.1) return;
  // The extended blade is about 2 m behind the mask, measured in
  // swimmer space. Project onto the view bearing, including in turns.
  const reach = 2.05 * Math.cos(pose.pitch);
  const along = Math.max(
    0.01,
    ((diver.x - eye.x - reach * s) * dx + (diver.z - eye.z + reach * c) * dz) /
      distance,
  );
  // A wall shortens the arm, whereas looking straight down can shrink
  // its horizontal projection while leaving the full arm unobstructed.
  const gain = MathUtils.smoothstep(
    eye.distanceToSquared(diver),
    1.6 ** 2,
    2.9 ** 2,
  );
  if (!gain) return;
  const y = diver.y - eye.y - 2.05 * Math.sin(pose.pitch);
  // Allow for toe drop in any trim and for the closer rail in a turn.
  const lateral = Math.abs(dx * c + dz * s) / distance;
  const radius = Math.atan2(0.17 + 0.25 * lateral, Math.hypot(y, along));
  const half = Math.max(
    0.08,
    Math.atan(0.86 * Math.tan((fov * Math.PI) / 360)) - radius,
  );
  const desired = Math.atan2(target.y - eye.y, distance);
  const center = Math.atan2(y, along);
  const angle = MathUtils.clamp(desired, center - half, center + half);
  target.y = MathUtils.lerp(target.y, eye.y + distance * Math.tan(angle), gain);
}

// Reuse the swimmer's body volumes for the trailing camera. Begin easing
// in before the mask, cylinder or sweeping blades reach the sight line.
// Shorten only the already-tested segment from the player to the eye, so
// staying clear of a buddy never takes the lens through a wall.
export function createChaseClearance() {
  const axis = new Vector3(),
    back = new Vector3(),
    delta = new Vector3();
  let shortening = 0;
  return function clearLead(eye, player, lead, pose, dt) {
    const reach = axis.subVectors(eye, player).length();
    if (reach < 1.6 || !pose) {
      shortening = 0;
      return;
    }
    axis.divideScalar(reach);
    let limit = reach;
    if (lead.distanceToSquared(player) < (reach + 3.6) ** 2) {
      aft(back, pose);
      for (const [d, radius] of body) {
        delta.subVectors(lead, player).addScaledVector(back, d);
        const along = delta.dot(axis);
        // Include the full recovery stroke at the knees and ankles.
        const margin = radius + (d > 1 ? 0.51 : 0.28);
        if (along < 0 || along > reach + margin) continue;
        const across = Math.sqrt(Math.max(0, delta.lengthSq() - along * along));
        const mix = MathUtils.smoothstep(across, margin, margin + 0.67);
        limit = Math.min(limit, MathUtils.lerp(along - margin, reach, mix));
      }
    }
    // If the guide is right next to the player the arm is already short.
    // Do not switch views just because the two divers are side by side.
    limit = Math.min(reach, Math.max(1.85, limit));
    const required = reach - limit;
    shortening =
      dt > 0 && shortening > required
        ? MathUtils.damp(shortening, required, 5.2, dt)
        : required;
    shortening = Math.min(shortening, Math.max(0, reach - 1.85));
    if (shortening < 0.0001) shortening = 0;
    else eye.addScaledVector(axis, -shortening);
  };
}

export function createDiverContact() {
  const a = new Vector3(),
    b = new Vector3(),
    delta = new Vector3(),
    centre = new Vector3(),
    normal = new Vector3(),
    correction = new Vector3();

  return function resolve(p, old, swimmer, other, pose, dt) {
    if (!other || p.distanceToSquared(other) > 4.5 ** 2) return false;
    aft(a, swimmer);
    aft(b, pose);
    correction.setScalar(0);
    // The boost substep is at most 25 cm. Both divers are wider than
    // this, so a single step cannot cross through a stationary partner.
    // Let a turning diver separate gradually and preserve the tangent.
    for (const [offset, radius] of body) {
      centre.subVectors(p, other).addScaledVector(a, offset);
      for (const [d, r] of body) {
        normal.copy(centre).add(correction).addScaledVector(b, -d);
        const contact = r + radius;
        const lengthSq = normal.lengthSq();
        if (lengthSq >= contact * contact) continue;
        const length = Math.sqrt(lengthSq);
        if (length > 1e-6) normal.divideScalar(length);
        else normal.set(Math.cos(pose.heading), 0, Math.sin(pose.heading));
        const approach = delta.subVectors(old, p).sub(correction).dot(normal);
        const separation = Math.max(0, approach + 1.6 * dt);
        correction.addScaledVector(
          normal,
          Math.min(contact - length, separation),
        );
        const inward = swimmer.velocity.dot(normal);
        if (inward < 0) swimmer.velocity.addScaledVector(normal, -inward);
      }
    }
    if (correction.lengthSq() < 1e-12) return false;
    p.add(correction);
    return true;
  };
}
