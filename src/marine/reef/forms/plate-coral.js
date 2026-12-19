const { sin, cos, max } = Math;

// A shaded foot gives way to a thin lamina. Trace its underside outwards,
// roll over the growing margin and follow the same folds back to the cup.
export function plateCoral(detail, ring) {
  // Allocate more vertices to each growing edge than to the sheltered
  // undersides. Pale margins follow the uneven bays around each shelf.
  const segments = [11, 24, 64][detail];
  for (let i = 0; i < (detail ? 6 : 4); i++) {
    const a = i * 2.4 + 0.17 * sin(i * 5);
    const radius = i === 0 ? 0.423 : 0.3 + 0.063 * cos(i * 4);
    const drift = i === 0 ? 0 : 0.302 + 0.037 * sin(3.86 * i);
    const height = 0.32 - 0.042 * i;
    let last;
    function layer(r, offset, shade) {
      last = ring(
        segments,
        last,
        (t) => {
          const fan = t - a;
          const notch = max(0, cos(3 * t + i + 0.87 * sin(t * 4))) ** 7;
          const lobe = cos(2 * fan + 0.41) + 0.38 * cos(4 * t - 0.69);
          const folds =
            0.039 * sin(3 * t + 2 * a + 0.64 * r) +
            0.016 * cos(6 * t - a + r) +
            0.049 * cos(fan);
          const lip =
            0.012 * cos(9 * t + a) + 0.006 * sin(17 * t + i) - 0.027 * notch;
          const width =
            r *
            radius *
            (1 +
              0.107 * lobe +
              0.081 * sin(t * 5 + a) +
              0.04 * cos(t * 8 - a) -
              0.171 * notch +
              0.021 * sin(13 * t + a) +
              0.059 * cos(fan));
          const rise = 0.083 * r * r + r * folds + r ** 4 * lip;
          const open = i ? 0.75 + 0.22 * r * cos(fan) : 1;
          return [
            cos(a) * drift + width * cos(t),
            height + rise + offset,
            sin(a) * drift + width * sin(t),
            open * shade * (0.97 + 0.094 * cos(t * 8 + i) - 0.085 * notch),
          ];
        },
        r === 0,
      );
    }
    layer(0.15, -height - 0.075, 0.16);
    if (detail) layer(0.37, -0.054, 0.38);
    if (detail === 2) layer(0.78, -0.022, 0.6);
    if (detail) layer(0.965, -0.016, 0.85);
    layer(1, -0.005, 2.28);
    if (detail === 2) layer(0.972, 0.002, 2.09);
    if (detail) layer(0.903, 0, 1.07);
    if (detail === 2) {
      layer(0.74, 0, 0.94);
      layer(0.46, 0, 0.72);
    }
    layer(0, 0, 0.39);
  }
}
