import { point, forkSides } from "../colony-math.js";

// Rounded fingers and short side buds on a thick fused foot.
export function fingers(detail, ring, branch) {
  for (let i = 0; i < [7, 13, 13][detail]; i++) {
    const a = i * 2.4,
      r = 0.395 * Math.sqrt(((i * 5) % 13) / 12),
      c = Math.cos(a),
      s = Math.sin(a);
    const foot = point(c * r * 0.64, -0.073, s * r * 0.64);
    const tip = point(
      c * r,
      0.62 - 0.73 * r + 0.061 * Math.sin(i * 8.8),
      s * r,
    );
    branch(foot, tip, 0.134, 0.051, 0.2, 1.46, [3, 5, 8][detail], true);
    if (!detail) continue;
    for (const sign of forkSides) {
      const bud = foot.clone().lerp(tip, 0.51 + 0.13 * sign);
      const fork = bud
        .clone()
        .add(
          point(
            0.09 * sign * s + 0.043 * c,
            0.16,
            -0.09 * sign * c + 0.043 * s,
          ),
        );
      branch(bud, fork, 0.068, 0.038, 0.54, 1.55, detail === 1 ? 3 : 6, true);
    }
  }
}
