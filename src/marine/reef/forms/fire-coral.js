// Generic Millepora hydrocoral. The site descriptions support the
// garden, but do not identify which species or growth habit dominates.
// https://www.nmns.edu.tw/en/our-research/featured/Collection-E00214/
export function fireCoral(detail, ring) {
  const { sin, cos, abs } = Math;
  const slices = [4, 12, 24][detail];
  const levels = [2, 5, 11][detail];
  // Encrusting foot with upright, irregularly folded blades. Use a
  // closed ring for both sides of each blade to keep its edge visible.
  let base;
  for (const [radius, y, light] of [
    [0.27, -0.04, 0.22],
    [0.24, 0.04, 0.65],
    [0.09, 0.067, 0.91],
    [0, 0.08, 0.9],
  ]) {
    base = ring(
      slices,
      base,
      (a) => {
        const r = radius * (1 + 0.17 * sin(5 * a));
        return [
          r * cos(a),
          y + 0.05 * r * sin(8 * a),
          0.81 * r * sin(a),
          light,
        ];
      },
      !radius,
    );
  }
  for (let i = 0; i < 6; i++) {
    const heading = i * 2.4;
    const axis = cos(heading),
      side = sin(heading);
    const height = 0.29 + 0.061 * sin(5 * i + 0.39);
    let previous;
    for (let j = 0; j <= levels; j++) {
      const t = j / levels;
      previous = ring(slices, previous, (angle) => {
        const across = cos(angle);
        const lip = 1 - 0.31 * across ** 4 + 0.084 * sin(across * 8 + i);
        const along = 0.023 + 0.098 * t + 0.015 * sin(across * 5 + 3 * t);
        const r = 0.072 + along + 0.02 * sin(angle) * (1.3 - t);
        const w = across * (0.093 + 0.036 * t) + 0.026 * sin(i - 4 * t);
        const light = 0.32 + 0.66 * t + (t === 1 ? 0.61 : 0.08 * abs(across));
        return [
          r * axis - w * side,
          height * lip * t,
          r * side + w * axis,
          light,
        ];
      });
    }
    ring(
      slices,
      previous,
      () => [0.19 * axis, height * (detail ? 0.9 : 1.035), 0.19 * side, 1.35],
      true,
    );
  }
}
