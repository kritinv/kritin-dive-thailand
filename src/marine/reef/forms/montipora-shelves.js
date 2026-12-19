// Overlapping laminae. Each blade rolls up at its live edge, with a dark
// underside and large embayments that survive all three mesh resolutions.
export function montipora(detail, ring) {
  const { sin, cos, abs } = Math;
  for (let i = 0; i < 8; i++) {
    const phase = i * 2.4,
      centre = i === 7 ? 0.03 : 0.235;
    const size = (0.274 + 0.044 * sin(4.9 * i)) * (i === 7 ? 0.81 : 1);
    let last;
    function contour(t, offset, light) {
      last = ring(
        [10, 23, 56][detail],
        last,
        (a) => {
          const ray = a - phase;
          const groove = cos(5 * a + 0.83 * sin(2 * a + phase) + phase);
          const cut = Math.max(0, groove) ** 6;
          const lobe =
            1 +
            0.13 * sin(3 * a + phase) +
            0.051 * cos(7 * a) +
            0.034 * sin(12 * a + phase) -
            0.17 * cut;
          const r = size * lobe * t;
          const tilt =
            0.112 * cos(ray) + 0.027 * sin(4 * a + i) + 0.034 * groove;
          const y =
            0.047 +
            i * 0.045 +
            offset +
            t * (tilt + 0.087 * t + 0.031 * t * sin(11 * a + phase));
          return [
            cos(phase) * centre + r * cos(a),
            y,
            sin(phase) * centre + 0.86 * r * sin(a),
            light * (1 - 0.17 * cut + 0.087 * abs(groove)),
          ];
        },
        t === 0,
      );
    }
    contour(0.135, -0.153 - i * 0.045, 0.17);
    if (detail) contour(0.67, -0.023, 0.39);
    contour(1, -0.007, 1.98);
    if (detail === 2) contour(0.981, 0, 2.22);
    if (detail) contour(0.905, 0.002, 1.09);
    if (detail === 2) contour(0.625, 0.003, 0.86);
    contour(0, 0, 0.52);
  }
}
