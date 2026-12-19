const { cos, sin, sqrt } = Math;

// A lower, broad meandroid colony. The walls and tinted valleys are made
// from the baked meander channel so that the ridges filter out at distance.
export function platygyra(detail, ring) {
  const count = [9, 18, 36][detail],
    steps = [4, 7, 15][detail];
  let last;
  for (let i = 0; i < steps; i++) {
    const t = i / steps,
      b = 1.92 * t - 0.35;
    last = ring(count, last, (a) => {
      const bulge = 0.072 * cos(3 * a + 2 * t) + 0.09 * sin(5 * a - 0.8 * t);
      const r = 0.478 * cos(b) * (1 + bulge);
      const x = r * cos(a),
        z = 0.87 * r * sin(a);
      const furrow = cos(14 * x + 5 * z) * sin(14 * z - 3 * x);
      return [
        x,
        0.048 + 0.319 * sin(b) + 0.026 * furrow,
        z,
        (0.46 + 0.82 * sqrt(t)) * (1 + 0.14 * furrow),
      ];
    });
  }
  ring(count, last, () => [0, 0.367, 0, 1.28], true);
}
