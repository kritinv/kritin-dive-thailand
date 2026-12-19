// Folded leaves grow from a common base. Their cross-sections flatten
// toward each crest, leaving open channels between the curled margins.
export function scrolls(detail, ring) {
  const n = [6, 12, 27][detail];
  for (let i = 0; i < [5, 9, 9][detail]; i++) {
    const a = i * 2.4,
      s = Math.sin(a),
      c = Math.cos(a),
      r = 0.39 * Math.sqrt(i / 8);
    const h = 0.54 - 0.58 * r + 0.078 * Math.sin(i * 3.74);
    let last;
    const layer = (t, w, shade) => {
      last = ring(n, last, (v) => {
        const leaf = 0.24 * Math.cos(v) * (0.43 + 0.6 * t);
        const fold =
          (0.075 * Math.sin(v) + 0.02 * Math.cos(5 * v + 3 * t + i)) * w;
        const radial = r * (0.44 + 0.69 * t) + fold + 0.79 * leaf * leaf;
        const scallop =
          0.06 * Math.sin(4 * v + i) + 0.017 * Math.cos(9 * v - 2 * i);
        return [
          c * radial - s * leaf,
          (h + scallop) * t - 0.036,
          s * radial + c * leaf,
          shade * (0.95 + 0.14 * Math.cos(6 * v)),
        ];
      });
    };
    layer(0, 0.38, 0.18);
    if (detail) layer(0.64, 0.84, 0.58);
    if (detail === 2) layer(0.94, 0.99, 0.94);
    layer(1, 1, 1.92);
    layer(detail ? 0.94 : 0.37, 0.72, detail ? 0.91 : 0.42);
    if (detail) layer(0.38, 0.26, 0.26);
  }
}
