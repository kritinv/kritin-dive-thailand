const { sin, cos, PI, exp } = Math;

// Massive, coalescing lobes shelter deep, shaded valleys. All six heads
// survive at distance, with the outer shoulders leaning into open water.
export function lobes(detail, ring) {
  const n = [5, 12, 26][detail],
    steps = [3, 6, 16][detail];
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4,
      r = i === 0 ? 0 : 0.24 + 0.037 * sin(14 * i);
    const radius = i === 0 ? 0.309 : 0.227 + 0.04 * cos(i * 3.81);
    const reach = 0.59 - r * 0.59 + 0.063 * sin(6.91 * i);
    let last;
    for (let j = 0; j <= steps; j++) {
      const b = (j / steps) * (PI / 2 + 0.27) - 0.27,
        h = sin(b);
      last = ring(
        n,
        last,
        (t) => {
          // Evaluate across the whole crown, including the pole. Crosswise
          // folds shorten some ribs and leave others almost uninterrupted.
          const x = cos(b) * cos(t),
            z = cos(b) * sin(t);
          const vein =
            sin(5.2 * x + 2.5 * h + i + 0.73 * cos(4.3 * z + 2 * h)) +
            0.52 * cos(5.87 * z - 2.3 * x + i);
          const channel = exp(-7.4 * vein * vein);
          const ridge = sin(6.3 * z - 2.2 * h + i) * cos(4.1 * x - 4.8 * h);
          const bud = sin(11.6 * x + 6 * h) * cos(9.2 * z - 3.2 * x + i);
          const relief = 0.115 * ridge - 0.094 * channel + 0.035 * bud;
          const w = radius * (1 + relief + 0.063 * vein);
          const offset = r * (0.92 + 0.29 * h);
          return [
            offset * cos(a) + w * x,
            0.038 +
              h * (reach + radius * relief) +
              0.036 * (x * sin(a) - z * cos(a)),
            offset * sin(a) + w * z,
            (0.49 + 0.83 * h + 0.15 * ridge + 0.068 * bud) *
              (1 - 0.38 * channel),
          ];
        },
        j === steps,
      );
    }
  }
}
