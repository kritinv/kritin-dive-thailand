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
