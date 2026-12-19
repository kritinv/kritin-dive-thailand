import { up, point } from "../colony-math.js";

// Thick soft-coral trunks with cauliflower-like clusters of pale polyps.
export function softCoral(detail, ring, branch) {
  const sides = [4, 5, 7][detail];
  for (let i = 0; i < (detail === 0 ? 5 : 8); i++) {
    const a = i * 2.4;
    const r = 0.36 * Math.sqrt(i / 7);
    const x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    const h = 0.66 - 0.88 * r + 0.07 * Math.sin(i * 3.7);
    const fork = point(x, h, z);
    branch(
      point(x * 0.24, -0.06, z * 0.24),
      fork,
      0.095,
      0.076,
      0.13,
      0.89,
      sides,
      detail === 0,
    );
    if (!detail) continue;
    for (let j = 0; j < (detail === 1 ? 3 : 5); j++) {
      const t = a + j * 2.4;
      const u = 0.117 * Math.cos(t),
        v = 0.117 * Math.sin(t);
      const end = point(
        x * 1.17 + u,
        h + 0.153 + 0.066 * Math.cos(t * 3),
        z * 1.17 + v,
      );
      branch(
        fork.clone().addScaledVector(up, -0.064),
        end,
        0.057,
        0.043 + 0.007 * Math.sin(t * 1.83),
        0.5,
        1.3,
        sides,
        true,
      );
      if (detail === 2) {
        for (const s of [-1, 1]) {
          const axis = point(
            u * s * 0.41,
            0.057 + 0.018 * s * Math.sin(t),
            v * s * 0.41,
          );
          const tip = end.clone().add(axis);
          branch(end, tip, 0.028, 0.023, 1.1, 2, 5, true);
          // Some polyps remain closed. Others flare into eight slender
          // rays, joined to the existing tip and carried by its sway.
          if (s * Math.sin(7.91 * t + 1.62 * j) < 0) continue;
          axis.normalize();
          const centre = tip.addScaledVector(axis, 0.021);
          const across = axis.clone().cross(up).normalize();
          const along = across.clone().cross(axis);
          const crown = ring(16, undefined, (angle) => {
            const open = 0.5 + 0.5 * Math.cos(8 * angle);
            const spread =
              0.0047 + open * (0.016 + 0.003 * Math.sin(3 * angle + t));
            const phase = angle + 1.17 * t;
            const p = centre
              .clone()
              .addScaledVector(across, Math.cos(phase) * spread)
              .addScaledVector(along, Math.sin(phase) * spread)
              .addScaledVector(
                axis,
                0.003 + open * (0.014 + 0.005 * Math.sin(angle + t)),
              );
            return [p.x, p.y, p.z, 1.45 + 1.68 * open];
          });
          ring(16, crown, () => [centre.x, centre.y, centre.z, 0.64], true);
        }
      }
    }
  }
}
