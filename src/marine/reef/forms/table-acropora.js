import { point } from "../colony-math.js";

// Tabular colonies have a broad flat crown. Short upright branchlets
// catch light over a pale, lobed growing margin.
export function tableAcropora(detail, ring, branch) {
  const n = [9, 17, 33][detail];
  let last;
  for (const [r, y, light] of [
    [0.14, -0.08, 0.17],
    [0.2, 0.19, 0.33],
    [0.64, 0.324, 1.23],
    [0.617, 0.36, 1.9],
    [0.55, 0.382, 0.9],
    [0.29, 0.408, 0.77],
    [0, 0.423, 0.85],
  ]) {
    last = ring(
      n,
      last,
      (a) => {
        const w = r * (1 + 0.093 * Math.sin(5 * a) + 0.038 * Math.sin(13 * a));
        return [
          w * Math.cos(a),
          y + 0.041 * r * Math.cos(7 * a),
          w * Math.sin(a),
          light,
        ];
      },
      r === 0,
    );
  }
  for (let i = 0; i < [0, 15, 96][detail]; i++) {
    const a = i * 2.4;
    const r = 0.556 * Math.sqrt((i * 0.75488) % 1);
    const base = point(Math.cos(a) * r, 0.364, Math.sin(a) * r);
    const top = point(
      base.x * 1.09,
      0.47 + 0.045 * Math.sin(i * 1.89),
      base.z * 1.09,
    );
    branch(base, top, 0.032, 0.016, 0.51, 1.74, 3, true);
  }
}
