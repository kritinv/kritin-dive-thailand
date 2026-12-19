import { point } from "../colony-math.js";
const { cos, sin, sqrt } = Math;

// Closely spaced knots on short interleaving twigs. The major forks stay
// fixed across detail levels so the silhouette survives a long approach.
export function cauliflower(detail, ring, branch) {
  const segments = [3, 4, 6][detail];
  const foot = point(0, -0.032, 0);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.39996;
    const axis = point(cos(a), 0, sin(a)),
      side = point(-sin(a), 0, cos(a));
    const r = 0.24 * sqrt(((i * 5) % 9) / 8);
    const joint = axis.clone().multiplyScalar(r * 0.55);
    joint.y = 0.147 - 0.22 * r;
    const tip = axis.clone().multiplyScalar(r);
    tip.y = 0.325 - 0.43 * r + 0.019 * cos(3 * i);
    const base = foot.clone().addScaledVector(axis, r * 0.28);
    if (!detail) {
      branch(base, tip, 0.077, 0.042, 0.27, 1.28, segments, true);
      continue;
    }
    branch(base, joint, 0.063, 0.048, 0.22, 0.68, segments);
    branch(joint, tip, 0.049, 0.021, 0.59, 1.2, segments, true);
    for (const sign of [-1, 1]) {
      const twig = joint.clone().lerp(tip, 0.4 + sign * 0.126);
      const end = tip
        .clone()
        .addScaledVector(side, 0.065 * sign)
        .addScaledVector(axis, 0.029);
      end.y += sign * 0.021 - 0.026;
      branch(twig, end, 0.042, 0.018, 0.65, 1.22, segments, true);
      if (detail !== 2) continue;
      const split = end
        .clone()
        .addScaledVector(axis, 0.034)
        .addScaledVector(side, -sign * 0.012);
      split.y += 0.025;
      branch(
        twig.clone().lerp(end, 0.52),
        split,
        0.024,
        0.015,
        0.82,
        1.49,
        4,
        true,
      );
      for (let k = 0; k < 3; k++) {
        const from = twig.clone().lerp(end, 0.27 + k * 0.256);
        const bud = from
          .clone()
          .addScaledVector(axis, k % 2 ? 0.029 : -0.024)
          .addScaledVector(side, 0.022 * sign);
        bud.y += 0.017;
        branch(from, bud, 0.016, 0.011, 0.74, 1.22, 4, true);
      }
    }
  }
}
