// Funnel-shaped sponge rims curl into a dark, hollow interior.
export function tubeSponge(detail, ring) {
  const segments = [8, 18, 39][detail];
  for (let i = 0; i < (detail === 0 ? 1 : 2); i++) {
    const radius = i === 0 ? 0.322 : 0.123;
    const a = i * 2.4,
      r = i === 0 ? 0 : 0.418;
    const height = i === 0 ? 0.645 : 0.238;
    let last;
    function level(h, w, shade) {
      last = ring(
        segments,
        last,
        (t) => {
          const width =
            radius *
            w *
            (1 +
              0.085 * Math.cos(3 * t + h * 2) +
              0.069 * Math.sin(t * 13 + h));
          const drift = r * (0.58 + 0.57 * h);
          const y =
            h * height +
            Math.max(0, h) *
              radius *
              (0.129 * Math.sin(i + t * 3) + 0.054 * Math.sin(t * 9));
          return [
            drift * Math.cos(a) + width * Math.cos(t),
            y,
            drift * Math.sin(a) + width * Math.sin(t),
            shade * (1 + 0.35 * Math.cos(t * 13 + h)),
          ];
        },
        w === 0,
      );
    }
    level(-0.12, 0.85, 0.23);
    if (detail === 2) level(0.19, 1.19, 0.51);
    if (detail) level(0.52, 1.22, 0.71);
    if (detail === 2) level(0.84, 1.03, 0.89);
    level(1, 0.88, 1.2);
    if (detail) level(0.986, 0.65, 1.34);
    level(0.79, detail ? 0.6 : 0, 0.115);
    if (detail) level(0.4, 0, 0.02);
  }
}
