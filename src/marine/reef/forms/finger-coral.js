import { point, forkSides, up } from "../colony-math.js";

const { sin, cos, sqrt, PI } = Math;

// Short, stocky branches meet at a broad base. Rings follow an arched
// axis up to a blunt knob so the middle mesh never ends in sharp cones.
export function fingers(detail, ring) {
  function lobe(root, tip, width, seed, bud) {
    const sides = bud ? [0, 5, 8][detail] : [4, 7, 12][detail];
    const steps = bud ? [0, 2, 6][detail] : [2, 4, 10][detail];
    const axis = tip.clone().sub(root).normalize();
    const side = point(cos(seed), 0, sin(seed)).cross(axis).normalize();
    const transverse = side.clone().cross(axis);
    const kink = width * (0.17 + 0.24 * sin(seed * 8.6));
    function centre(t) {
      return root
        .clone()
        .lerp(tip, t)
        .addScaledVector(side, kink * sin(PI * t))
        .addScaledVector(transverse, width * 0.13 * sin(2 * PI * t));
    }
    let last;
    const shoulder = bud ? 0.76 : 0.89;
    for (let j = 0; j <= steps; j++) {
      const t = j === steps ? (bud ? 0.931 : 0.979) : (shoulder * j) / steps;
      const p = centre(t);
      const taper =
        (1 - 0.38 * t + 0.061 * sin(8 * t + seed)) * (j === steps ? 0.62 : 1);
      const light = (bud ? 0.56 : 0.18) + 0.89 * t;
      last = ring(sides, last, (a) => {
        const angle = a + 0.4 * t;
        const knot =
          cos(3 * angle - 4 * t + seed) + 0.4 * sin(5 * angle + seed);
        const radius = width * taper * (1 + 0.105 * knot);
        const q = p
          .clone()
          .addScaledVector(side, radius * cos(angle))
          .addScaledVector(transverse, radius * sin(angle))
          .addScaledVector(axis, width * 0.046 * knot);
        return [q.x, q.y, q.z, light + 0.063 * knot];
      });
    }
    ring(sides, last, () => [tip.x, tip.y, tip.z, bud ? 1.78 : 1.68], true);
    return centre;
  }
  for (let i = 0; i < (detail ? 11 : 8); i++) {
    const a = i * 2.39996;
    const r = 0.391 * sqrt(((i * 7) % 11) / 10);
    const c = cos(a),
      s = sin(a);
    const foot = point(c * r * 0.49, -0.067, s * r * 0.49);
    const tip = point(c * r, 0.602 - 0.74 * r + 0.044 * sin(i * 8.8), s * r);
    const width = (detail ? 0.112 : 0.12) * (1 + 0.13 * sin(i * 5.94));
    const centre = lobe(foot, tip, width, a, false);
    if (!detail) continue;
    for (const sign of forkSides) {
      const angle = a + sign * (1.02 + 0.63 * cos(4.73 * i));
      const start = centre(0.57 + 0.14 * sign + 0.058 * sin(i));
      const end = start
        .clone()
        .addScaledVector(up, 0.146 + 0.05 * cos(i * 4.39 + sign))
        .add(point(0.109 * cos(angle), 0, 0.109 * sin(angle)));
      lobe(start, end, width * 0.56, angle, true);
    }
  }
}
