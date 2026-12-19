import { point } from "../colony-math.js";

// Sweep a continuous tube down each helix. Adjacent spans share the same
// vertices and normals so the lit side stays smooth through tight bends.
export function seaWhip(detail, ring) {
  const sections = [9, 22, 56][detail];
  const sides = [3, 5, 8][detail];
  for (let i = 0; i < [2, 3, 4][detail]; i++) {
    const spin = 11.6 + i * 1.46;
    const curl = 0.063 + 0.019 * i;
    const dx = 0.316 * Math.sin(i * 2.41);
    const dz = 0.284 * Math.cos(i * 2.41);
    const length = 1.29 - 0.153 * i;
    let previous;
    for (let j = 0; j <= sections + 1; j++) {
      const t = Math.min(1, j / sections);
      const angle = t * spin + i * 3.1;
      const x = Math.cos(angle) * curl,
        z = Math.sin(angle) * curl;
      const center = point(t * (x + dx), t * length - 0.095, t * (z + dz));
      const tangent = point(
        x + dx - t * spin * z,
        length,
        z + dz + t * spin * x,
      ).normalize();
      const radial = point(tangent.y, -tangent.x, 0).normalize();
      const binormal = radial.clone().cross(tangent);
      const cap = j > sections;
      if (cap) center.addScaledVector(tangent, 0.006);
      const width = (0.016 - 0.007 * t) * (1 - 0.53 * t ** 18);
      previous = ring(
        sides,
        previous,
        (a) => {
          const bumps =
            detail === 2
              ? Math.sin(3 * a + 0.9 * j + i) * Math.cos(1.7 * j)
              : 0;
          const r = cap ? 0 : width * (1 + 0.13 * bumps);
          const p = center
            .clone()
            .addScaledVector(radial, r * Math.cos(a))
            .addScaledVector(binormal, r * Math.sin(a));
          return [p.x, p.y, p.z, (0.53 + 1.26 * t) * (1 + 0.21 * bumps)];
        },
        cap,
      );
    }
  }
}
