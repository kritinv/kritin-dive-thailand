// Low irregular mounds. Small independent calices rise from a common
// skeleton. The cream-coloured stars only need geometry near the viewer.
export function galaxea(detail, ring) {
  const { cos, sin, sqrt } = Math;
  for (let i = 0; i < 7; i++) {
    const a = i * 2.39996,
      radius = i === 0 ? 0 : 0.26;
    const x = radius * cos(a),
      z = radius * sin(a);
    const size = 0.197 + 0.028 * sin(4.6 * i);
    const top = i === 0 ? 0.361 : 0.24 + 0.051 * sin(i * 7);
    let last;
    for (const [r, h, light] of [
      [0.79, -0.084, 0.27],
      [1, top * 0.56, 0.65],
      [0.81, top * 0.91, 0.97],
      [0.53, top, 1.12],
      [0, top + 0.011, 1.26],
    ]) {
      last = ring(
        [6, 10, 22][detail],
        last,
        (t) => {
          const l = size * r * (1 + 0.071 * sin(4 * t + i));
          return [x + l * cos(t), h + 0.09 * l * sin(t), z + l * sin(t), light];
        },
        !r,
      );
    }
    if (!detail) continue;
    for (let j = 0; j < (detail === 2 ? 49 : 10); j++) {
      const phase = j * 2.4 + i,
        d = size * 0.844 * sqrt(j / (detail === 2 ? 49 : 10));
      const u = d * cos(phase),
        v = d * sin(phase);
      const y =
        top + 0.026 + 0.015 * sin(j * 7) - (0.55 * d * d) / size + 0.09 * v;
      let row;
      for (const [r, h, light] of [
        [0.019, -0.051, 0.41],
        [0.016, 0.005, 1.85],
        [0.008, 0, 1.13],
        [0, -0.009, 0.41],
      ]) {
        row = ring(
          detail === 2 ? 8 : 4,
          row,
          (t) => [
            x + u + r * cos(t) + u * h,
            y + h + (r ? 0.0036 * cos(4 * t) : 0),
            z + v + r * sin(t) + v * h,
            light,
          ],
          !r,
        );
      }
    }
  }
}
