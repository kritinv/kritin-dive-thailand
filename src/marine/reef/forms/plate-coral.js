const { sin, cos, max } = Math;

// A shaded foot gives way to a thin lamina. Trace its underside outwards,
// roll over the growing margin and follow the same folds back to the cup.
export function plateCoral(detail, ring) {
  const segments = [9, 18, 42][detail];
  for (let i = 0; i < (detail ? 7 : 3); i++) {
    const a = i * 2.4 + 0.17 * sin(i * 5);
    const radius = i === 0 ? 0.423 : 0.3 + 0.063 * cos(i * 4);
    const drift = i === 0 ? 0 : 0.297;
    const height = 0.32 - 0.035 * i;
    let last;
    function layer(r, offset, shade) {
      last = ring(
        segments,
        last,
        (t) => {
          const fan = t - a;
          const notch = max(0, cos(3 * t + i + 0.87 * sin(t * 4))) ** 12;
          const folds =
            0.048 * sin(3 * t + 2 * a + 0.64 * r) +
            0.024 * cos(6 * t - a + r) +
            0.057 * cos(fan);
          const lip =
            0.014 * cos(9 * t + a) + 0.006 * sin(17 * t + i) - 0.033 * notch;
          const width =
            r *
            radius *
            (1 +
              0.095 * sin(t * 5 + a) +
              0.057 * cos(t * 8 - a) -
              0.145 * notch +
              0.031 * sin(13 * t + a) +
              0.059 * cos(fan));
          const rise = 0.091 * r * r + r * folds + r ** 4 * lip;
          return [
            cos(a) * drift + width * cos(t),
            height + rise + offset,
            sin(a) * drift + width * sin(t),
            shade * (0.97 + 0.094 * cos(t * 8 + i) - 0.085 * notch),
          ];
        },
        r === 0,
      );
    }
    layer(0.15, -height - 0.075, 0.16);
    if (detail) layer(0.37, -0.054, 0.38);
    if (detail === 2) layer(0.78, -0.027, 0.6);
    if (detail) layer(0.965, -0.016, 0.85);
    layer(1, -0.005, 1.97);
    if (detail === 2) layer(0.972, 0.002, 1.83);
    if (detail) layer(0.903, 0, 1.07);
    if (detail === 2) {
      layer(0.74, 0, 0.94);
      layer(0.46, 0, 0.72);
    }
    layer(0, 0, 0.39);
  }
}
