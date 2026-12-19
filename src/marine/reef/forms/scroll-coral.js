const { sin, cos, sqrt } = Math;

// Short upright sheets wind back on themselves. Trace one side of each
// curled leaf from left to right, then return along its shaded reverse.
export function scrolls(detail, ring) {
  const segments = [10, 22, 56][detail];
  const layers = [2, 4, 7][detail];
  for (let i = 0; i < (detail ? 9 : 7); i++) {
    const a = i * 2.39996;
    const spread = 0.338 * sqrt(i / 8);
    const height = 0.53 - 0.49 * spread + 0.063 * sin(i * 4.81);
    const width = 0.166 + 0.045 * sin(i * 1.74);
    let last;
    for (let j = 0; j < layers; j++) {
      const t = 1 - (1 - j / (layers - 1)) ** 1.69;
      last = ring(segments, last, (v) => {
        const u = cos(v);
        const edge = 0.037 * sin(5.1 * u + a) + 0.015 * cos(12 * u - 2 * a);
        const twist = a + 0.32 * t * sin(i * 6.85) + 0.15 * u;
        const angle = u * (1.12 + 1.04 * t) + 0.31 * sin(i + 3.4 * u);
        const radius =
          width * (0.43 + 0.57 * t) +
          (0.026 * sin(8 * u + t + i) + 0.017 * cos(12 * u - i)) * t -
          sin(v) * (0.0001 + 0.011 * (1 - t));
        const radial = spread * (0.62 + 0.58 * t);
        const h = height * (1 - 0.2 * u * u) + edge;
        return [
          radial * cos(a) + radius * cos(twist + angle),
          h * t - 0.042,
          radial * sin(a) + radius * sin(twist + angle),
          0.22 + t * (0.77 + 0.14 * cos(13 * u + i)) + 1.35 * t ** 31,
        ];
      });
    }
  }
}
