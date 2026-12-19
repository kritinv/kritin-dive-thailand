// An old, lobed head. Evaluate broad lobes in 3D so the crown closes
// without streaks radiating from a singular point at its top.
export function boulderCoral(detail, ring) {
  const n = [10, 26, 64][detail];
  const steps = [5, 11, 28][detail];
  const { sin, cos } = Math;
  let last;
  for (let j = 0; j <= steps; j++) {
    const beta = (j / steps) * (Math.PI / 2 + 0.35) - 0.35;
    last = ring(
      n,
      last,
      (a) => {
        const x = cos(beta) * cos(a),
          y = sin(beta),
          z = cos(beta) * sin(a);
        const folds =
          sin(5.3 * x + 2.7 * y) * cos(5.5 * z - 2.4 * x) +
          0.46 * sin(7.1 * y - 4.8 * x + z);
        const seam =
          cos(5.4 * z - 1.8 * y + sin(3.4 * x)) + 0.49 * cos(7.8 * x + 4.9 * y);
        const groove = Math.exp(-seam * seam * 19);
        const pits = sin(13 * x + 4 * y) * cos(14 * z - 7 * y);
        const r = 0.495 + 0.049 * folds - 0.034 * groove + 0.011 * pits;
        return [
          r * x,
          0.096 + r * y + 0.028 * folds,
          r * z,
          (0.62 + 0.68 * y + 0.126 * folds + 0.08 * pits) * (1 - 0.27 * groove),
        ];
      },
      j === steps,
    );
  }
}
