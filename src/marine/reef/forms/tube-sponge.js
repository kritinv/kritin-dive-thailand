const { cos, sin, max } = Math;

// Paired, asymmetrically ribbed vases. The wall continues over the rolled
// rim and down the darker exhalant cavity, thinning toward the opening.
export function tubeSponge(detail, ring) {
  for (let i = 0; i < (detail ? 2 : 1); i++) {
    const segments = i === 0 ? [9, 24, 54][detail] : [0, 14, 30][detail];
    const radius = i === 0 ? 0.322 : 0.123;
    const a = i * 2.4,
      r = i === 0 ? 0 : 0.418;
    const height = i === 0 ? 0.645 : 0.238;
    let last;
    function level(h, w, shade, surface = 0) {
      last = ring(
        segments,
        last,
        (t) => {
          const twist = t + 0.09 * sin(3 * h + t) + 0.17 * h;
          const ribs = max(0, cos(11 * twist + i)) ** 2;
          const grain = sin(17 * t - 5 * h) * cos(11 * h + 3 * t);
          const width =
            radius *
            w *
            (1 +
              0.099 * cos(3 * t + h * 2) +
              0.048 * sin(t * 6 - h) +
              surface * (0.14 * ribs + 0.052 * grain - 0.042));
          const drift = r * (0.58 + 0.57 * h);
          const y =
            h * height +
            max(0, h) ** 2 *
              radius *
              (0.122 * sin(i + t * 3) +
                0.073 * sin(t * 7) +
                0.032 * cos(12 * t + i) +
                0.078 * cos(t + i));
          return [
            drift * cos(a) + radius * 0.21 * h * h + width * cos(t),
            y,
            drift * sin(a) + width * sin(t),
            shade * (1 + surface * (0.32 * ribs - 0.13 + 0.19 * grain)),
          ];
        },
        w === 0,
      );
    }
    level(-0.12, 0.85, 0.23, 0.53);
    if (detail === 2) level(0.12, 1.09, 0.45, 0.89);
    if (detail) level(0.34, 1.19, 0.59, 1);
    if (detail === 2) level(0.56, 1.16, 0.74, 1);
    if (detail) level(0.76, 1.02, 0.82, 0.93);
    if (detail === 2) level(0.89, 0.928, 0.94, 0.67);
    if (detail) level(0.961, 0.91, 1.04, 0.36);
    level(1, 0.864, 1.34, 0.22);
    if (detail === 2) level(1.008, 0.794, 1.52, 0.17);
    if (detail) level(0.986, 0.71, 1.13, 0.12);
    if (detail === 2) level(0.938, 0.68, 0.64, 0.18);
    level(0.79, detail ? 0.69 : 0, 0.18, 0.25);
    if (detail === 2) level(0.52, 0.64, 0.075, 0.17);
    if (detail) level(0.32, 0, 0.02);
  }
}
