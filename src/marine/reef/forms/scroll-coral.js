const { sin, cos, sqrt, max } = Math;

// Short upright sheets wind back on themselves. Trace one side of each
// curled leaf from left to right, then return along its shaded reverse.
export function scrolls(detail, ring) {
  const segments = [10, 22, 62][detail];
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
        // Distribute samples along the two broad faces of the sheet.
        // The folds run continuously up the blade into the curled rim.
        const u = cos(v) * (1 - 0.23 * sin(v) ** 2);
        const fold = sin(8 * u + 1.5 * t + i);
        const pleat = cos(17 * u - i + 1.1 * fold + 0.94 * t);
        const split = max(0, cos(7 * u + a + 0.7 * fold)) ** 6;
        const edge =
          0.037 * sin(5.1 * u + a) +
          0.015 * cos(12 * u - 2 * a) +
          0.013 * pleat -
          0.063 * split;
        const twist = a + 0.36 * t * sin(i * 6.85) + 0.15 * u;
        const angle = u * (1.12 + 1.04 * t) + 0.31 * sin(i + 3.4 * u);
        const radius =
          width * (0.43 + 0.57 * t) +
          (0.03 * fold + 0.017 * cos(12 * u - i)) * t +
          (0.011 * pleat - 0.016 * split) * t * t +
          (0.028 * fold + 0.01 * pleat) * t ** 7 -
          sin(v) * 0.011 * (1 - t);
        const radial = spread * (0.41 + 0.79 * t);
        const h = height * (1 - 0.2 * u * u) + edge;
        const exposure =
          1 - 0.39 * split - 0.29 * max(0, sin(v)) * (1 - t ** 7);
        const margin = t ** 31 * (1.68 + 0.35 * fold);
        return [
          radial * cos(a) + radius * cos(twist + angle),
          h * t - 0.042,
          radial * sin(a) + radius * sin(twist + angle),
          0.2 + exposure * (t * (0.9 + 0.21 * pleat + 0.15 * fold) + margin),
        ];
      });
    }
  }
}
