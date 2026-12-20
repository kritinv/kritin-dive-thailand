// Competing growth centres on the upper hemisphere. A single, continuous
// skin forms rounded hummocks and a shaded crease where fronts meet.
const buds = Array.from({ length: 31 }, (_, i) => {
  const y = 1 - (1.37 * (i + 0.41)) / 31;
  const r = Math.sqrt(1 - y * y);
  const a = 2.399963 * i + 0.11 * Math.sin(8.3 * i);
  return [r * Math.cos(a), y, r * Math.sin(a), 0.012 * Math.cos(i * 9.2)];
});

export function boulderCoral(detail, ring) {
  const n = [12, 30, 72][detail];
  const steps = [6, 13, 32][detail];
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
        const wx = x + 0.041 * sin(8 * y + 4 * z);
        const wz = z + 0.035 * cos(7 * x - 5 * y);
        let first = Infinity,
          second = Infinity;
        for (const [u, v, w, offset] of buds) {
          const d = (wx - u) ** 2 + (y - v) ** 2 + (wz - w) ** 2 + offset;
          if (d < first) {
            second = first;
            first = d;
          } else if (d < second) second = d;
        }
        const groove = Math.exp(-19 * (second - first));
        const pits = sin(13 * x + 4 * y) * cos(14 * z - 7 * y);
        const mound = Math.exp(-first * 8);
        const r =
          0.456 + 0.046 * folds + 0.066 * mound - 0.021 * groove + 0.009 * pits;
        return [
          r * x,
          0.096 + r * y + 0.028 * folds,
          r * z,
          (0.51 + 0.68 * y + 0.086 * folds + 0.25 * mound + 0.07 * pits) *
            (1 - 0.38 * groove),
        ];
      },
      j === steps,
    );
  }
}
