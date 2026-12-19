const { cos, sin } = Math;

// A smooth, broad Porites helmet on a scalloped, recessed foot. Keep the
// outer shoulder at every distance so silhouettes survive the transition.
export function poritesHelmet(detail, ring) {
  const count = [10, 19, 36][detail];
  let last;
  function contour(radius, height, light) {
    last = ring(count, last, (a) => {
      const shoulder = 0.058 * cos(3 * a + 0.3) + 0.027 * sin(5 * a + height);
      const skirt = Math.max(0, 0.99 - 3 * height);
      const r = radius * (1 + shoulder + 0.045 * skirt * cos(8 * a));
      const x = r * cos(a),
        z = 0.91 * r * sin(a);
      return [
        x + 0.14 * height,
        height + x * 0.085 + z * 0.064 + 0.039 * r * sin(4 * a),
        z,
        light * (1 + shoulder + 0.086 * skirt * sin(8 * a)),
      ];
    });
  }
  contour(0.39, -0.064, 0.29);
  if (detail) contour(0.47, 0.018, 0.45);
  contour(0.533, 0.13, 0.79);
  if (detail === 2) contour(0.535, 0.193, 0.92);
  const bands = [2, 5, 10][detail];
  for (let i = 0; i < bands; i++) {
    const a = (1.57 * i) / bands;
    contour(0.527 * cos(a), 0.24 + 0.42 * sin(a), 0.99 + 0.26 * sin(a));
  }
  ring(count, last, () => [0.092, 0.66, 0, 1.25], true);
}
