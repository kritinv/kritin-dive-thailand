// Massive, coalescing lobes shelter deep, shaded valleys.
export function lobes(detail, ring) {
  const n = [6, 12, 24][detail],
    steps = [3, 6, 14][detail];
  for (let i = 0; i < [4, 6, 6][detail]; i++) {
    const a = i * 2.4,
      r = i === 0 ? 0 : 0.24 + 0.037 * Math.sin(14 * i);
    const radius = i === 0 ? 0.309 : 0.227 + 0.04 * Math.cos(i * 3.81);
    let last;
    for (let j = 0; j <= steps; j++) {
      const b = (j / steps) * 1.84 - 0.27,
        h = Math.sin(b);
      last = ring(
        n,
        last,
        (t) => {
          const ridge =
            Math.sin(t * 4 + i + 0.52 * Math.cos(t * 5 + h * 4.3)) +
            0.45 * Math.cos(6 * h + i);
          const cut = Math.exp(-ridge * ridge * 12);
          const w =
            (1 - 0.146 * cut + 0.048 * ridge) *
            radius *
            Math.cos(b) *
            (1 + 0.083 * Math.cos(5 * t + i));
          const offset = r * (0.92 + 0.29 * h);
          return [
            offset * Math.cos(a) + w * Math.cos(t),
            0.038 +
              h * (0.59 - r * 0.59 + 0.063 * Math.sin(6.91 * i)) +
              w * 0.14 * Math.sin(4 * t - i),
            offset * Math.sin(a) + w * Math.sin(t),
            (0.43 + 0.83 * h + 0.11 * Math.cos(5 * t - i)) * (1 - 0.26 * cut),
          ];
        },
        j === steps,
      );
    }
  }
}
