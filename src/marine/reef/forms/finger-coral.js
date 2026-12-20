import { point, forkSides, up } from "../colony-math.js";

const { sin, cos, sqrt, PI } = Math;

// Short, stocky branches meet at a broad base. Rings follow an arched
// axis up to a blunt knob so the middle mesh never ends in sharp cones.
export function fingers(detail, ring) {
  // Coalesced crust between the lower stems. Vary its scallops with
  // direction so the whole thicket grows out of a single uneven base.
  const skirt = [0, 14, 32][detail];
  if (skirt) {
    let last;
    const bands = detail === 2 ? 7 : 3;
    for (let j = 0; j <= bands; j++) {
      const b = (1.84 * j) / bands - 0.27;
      last = ring(
        skirt,
        last,
        (a) => {
          const scallop = 0.068 * cos(4 * a + sin(3 * a)) + 0.049 * sin(7 * a);
          const r = 0.316 * cos(b) * (1 + scallop);
          const x = r * cos(a),
            z = r * sin(a);
          const crest = sin(26 * x + 7 * z) * cos(17 * z - 11 * x);
          return [
            x,
            0.138 * sin(b) + crest * 0.017,
            z,
            0.37 + 0.094 * crest + scallop,
          ];
        },
        j === bands,
      );
    }
  }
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
    // Round the distal ends into cylinders. Sample the last two bands
    // more closely and grade the pigment continuously over the cap.
    const shoulder = bud ? 0.79 : 0.87;
    for (let j = 0; j <= steps; j++) {
      const t =
        j === steps ? (bud ? 0.955 : 0.972) : (shoulder * j) / (steps - 1);
      const p = centre(t);
      const taper =
        (1 - 0.32 * t + 0.061 * sin(8 * t + seed)) * (j === steps ? 0.59 : 1);
      const light = (bud ? 0.49 : 0.21) + 0.83 * t + 0.36 * t ** 8;
      last = ring(sides, last, (a) => {
        const angle = a + 0.4 * t;
        const knot =
          cos(3 * angle - 4 * t + seed) + 0.4 * sin(5 * angle + seed);
        const bulge = sin(2 * angle + seed + t * 2.7) * sin(PI * t);
        const radius = width * taper * (1 + 0.063 * knot + 0.13 * bulge);
        const q = p
          .clone()
          .addScaledVector(side, radius * cos(angle))
          .addScaledVector(transverse, radius * sin(angle))
          .addScaledVector(axis, width * 0.042 * knot * (1 - t));
        return [q.x, q.y, q.z, light + 0.055 * knot + 0.118 * bulge];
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
      const start = centre(0.51 + 0.15 * sign + 0.058 * sin(i));
      const reach = 0.125 + 0.028 * sin(i * 7.3 + sign);
      const end = start
        .clone()
        .addScaledVector(up, 0.166 + 0.058 * cos(i * 4.39 + sign))
        .add(point(reach * cos(angle), 0, reach * sin(angle)));
      lobe(start, end, width * (0.55 + 0.08 * cos(angle)), angle, true);
    }
  }
}
