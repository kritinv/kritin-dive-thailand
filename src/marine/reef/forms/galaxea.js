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
    const count = detail === 2 ? 49 : 7;
    for (let j = 0; j < count; j++) {
      const phase = j * 2.4 + i + 0.074 * cos(j * 7 + i);
      // Follow the actual two upper bands. A paraboloid puts many of
      // the outer cups completely inside the flat top of the skeleton.
      const s = 0.78 * sqrt(j / count);
      const d = size * s * (1 + 0.071 * sin(4 * phase + i));
      const u = d * cos(phase),
        v = d * sin(phase);
      const shoulder = Math.max(0, (s - 0.53) / 0.28);
      const y =
        top * (1 - 0.09 * shoulder) +
        0.09 * v +
        0.011 * Math.max(0, 1 - s / 0.53) +
        0.021 +
        0.009 * sin(j * 7);
      const spread = 0.93 + 0.21 * sin(1.86 * phase);
      let row;
      function level(r, h, light, crest = 0) {
        row = ring(
          detail === 2 ? 8 : 6,
          row,
          (t) => {
            const tooth = crest * cos((detail === 2 ? 4 : 3) * t);
            const radius = r * spread * (1 + 0.13 * tooth);
            const angle = t + phase;
            return [
              x + u + radius * cos(angle) + 2.1 * u * h,
              y + h + tooth * 0.005 - radius * 0.44 * shoulder * cos(t),
              z + v + radius * sin(angle) + 2.1 * v * h,
              light + 0.52 * tooth,
            ];
          },
          !r,
        );
      }
      level(0.018, -0.042, 0.44);
      level(0.017, 0.005, 1.91, 1);
      if (detail === 2) level(0.009, -0.001, 1.21, 0.42);
      level(0, -0.009, 0.19);
    }
  }
}
