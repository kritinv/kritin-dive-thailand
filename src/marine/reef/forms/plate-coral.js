// Whorls of thin, ruffled, overlapping plates with pale growing edges.
export function plateCoral(detail, ring) {
  const segments = [8, 15, 34][detail];
  for (let i = 0; i < (detail ? 7 : 3); i++) {
    const a = i * 2.4,
      radius = i === 0 ? 0.423 : 0.3 + 0.063 * Math.cos(i * 4);
    const drift = i === 0 ? 0 : 0.297;
    const height = 0.32 - 0.035 * i;
    let last;
    function layer(r, h, shade) {
      last = ring(
        segments,
        last,
        (t) => {
          const width =
            r *
            radius *
            (1 + 0.11 * Math.sin(t * 5 + a) + 0.056 * Math.cos(t * 8));
          const y =
            h +
            r *
              (0.046 * Math.sin(t * 4 + a * 2) +
                0.023 * Math.cos(t * 7) +
                0.063 * Math.cos(t - a));
          return [
            Math.cos(a) * drift + width * Math.cos(t),
            y,
            Math.sin(a) * drift + width * Math.sin(t),
            shade * (0.93 + 0.07 * Math.cos(t * 11)),
          ];
        },
        r === 0,
      );
    }
    layer(0.16, -0.09, 0.16);
    layer(1, height + 0.089, 1.84);
    if (detail) layer(0.915, height + 0.067, 1);
    if (detail === 2) layer(0.65, height + 0.021, 0.69);
    layer(0, height, 0.39);
  }
}
