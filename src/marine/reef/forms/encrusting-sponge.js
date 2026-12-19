// A low common base with clustered oscula. The outer wall rounds over the
// lip and continues into the depression, even in the distant silhouette.
export function encrustingSponge(detail, ring) {
  const { sin, cos, sqrt } = Math;
  const segments = [5, 10, 18][detail];
  for (let j = 0; j < (detail ? 9 : 5); j++) {
    const phase = j * 2.4;
    const spread = j ? 0.126 * sqrt(j + 0.27) : 0;
    const radius = j ? 0.092 + 0.039 * sin(j * 3.83) : 0.139;
    const h = j ? 0.114 + 0.054 * sin(phase * 3.17) : 0.184;
    let last;
    function level(t, width, light) {
      last = ring(
        segments,
        last,
        (a) => {
          const groove = sin(5 * a + phase + t) * cos(3 * a - 2 * t);
          const wave = 0.11 * groove + 0.1 * cos(3 * a - phase);
          const r = radius * width * (1 + wave);
          const drift = spread * (0.85 + 0.27 * t);
          return [
            drift * cos(phase) + r * cos(a),
            h * t + 0.021 * width * wave + 0.008 * width * sin(a + phase),
            drift * sin(phase) + r * sin(a),
            light * (1 + wave * 1.4),
          ];
        },
        width === 0,
      );
    }
    level(-0.49, 1.31, 0.23);
    level(0.29, 1.15, 0.81);
    if (detail) level(0.54, 0.8, 1.04);
    if (detail === 2) level(0.81, 0.56, 1.18);
    level(1, 0.46, 1.47);
    if (detail) level(0.97, 0.31, 1.1);
    if (detail) level(0.72, 0.28, 0.16);
    level(0.39, 0, 0.035);
  }
}
