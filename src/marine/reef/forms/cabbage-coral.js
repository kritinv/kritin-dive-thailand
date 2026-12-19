const { cos, sin, exp } = Math;

// Contorted unifacial sheets in a nested rosette. Each tier opens at a
// different azimuth and the lower surface darkens towards the shared base.
export function cabbage(detail, ring) {
  const n = [7, 16, 38][detail];
  for (let i = 0; i < 3; i++) {
    const phase = i * 2.24,
      radius = 0.46 - i * 0.139,
      h = 0.268 + 0.073 * i;
    let last;
    const layer = (t, thickness, light) => {
      last = ring(n, last, (a) => {
        const fold = cos(4 * a + phase + t * 0.85) + 0.57 * sin(7 * a - phase);
        const notch = exp(-6.1 * (1 - cos(a - phase)));
        const margin = 0.013 * sin(13 * a + phase) * t * t * t;
        const slope = sin(a + phase) * 0.03;
        const rad =
          radius * (0.21 + 0.79 * t * t) +
          (0.029 * fold - 0.077 * notch) * t +
          thickness;
        const y =
          h * t -
          0.047 +
          (slope + 0.046 * fold - 0.17 * notch) * t * t +
          margin;
        return [
          cos(a) * rad + 0.042 * t * cos(phase),
          y,
          sin(a) * rad + 0.023 * t * sin(phase),
          light * (1 + 0.11 * fold - 0.23 * notch),
        ];
      });
    };
    layer(0, 0.01, 0.27);
    if (detail) layer(0.53, 0.013, 0.45);
    if (detail === 2) layer(0.85, 0.013, 0.75);
    layer(0.979, 0.012, 0.89);
    layer(1, 0.003, 1.61);
    if (detail) layer(0.974, -0.003, 1.06);
    if (detail === 2) layer(0.83, -0.003, 0.93);
    layer(0.42, -0.004, 0.56);
    ring(n, last, () => [0, 0.013, 0, 0.22], true);
  }
}
