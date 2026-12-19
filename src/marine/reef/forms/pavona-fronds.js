const { cos, sin, sqrt } = Math;

// Each row sets the fraction of blade height, pigment and half-thickness.
const bladeSides = [8, 18, 44];
const bladeRows = bladeSides.map((_, detail) => [
  [0, 0.21, 0.013],
  ...(detail ? [[0.39, 0.49, 0.005]] : []),
  ...(detail === 2 ? [[0.71, 0.82, 0.003]] : []),
  [0.941, 1.04, 0.0025],
  [1, 1.52, 0.00008],
]);

// Vertical, two-sided fronds. A narrow elliptical cross-section follows a
// pleated midline. The folds run to the scalloped, light-catching margin.
export function pavona(detail, ring) {
  const count = bladeSides[detail];
  for (let leaf = 0; leaf < 7; leaf++) {
    const a = leaf * 2.39996,
      c = cos(a),
      s = sin(a),
      spread = 0.31 * sqrt(leaf / 6);
    const h = 0.49 - 0.57 * spread + 0.038 * sin(8 * leaf);
    let last;
    for (const [t, light, thickness] of bladeRows[detail]) {
      last = ring(count, last, (v) => {
        const u = cos(v),
          edge = 1 - u * u;
        const fold =
          0.027 * sin(5.5 * u + leaf + 0.85 * t) +
          0.009 * sin(10 * u - 0.6 * leaf);
        const scallop =
          0.046 * cos(6 * u + leaf * 3.1) + 0.012 * sin(14 * u + leaf);
        const radial =
          spread * (0.39 + 0.69 * t) +
          (0.054 * u * u + fold) * t -
          sin(v) * thickness;
        const width = u * (0.094 + 0.11 * t);
        return [
          c * radial - s * width,
          t * (h + scallop + 0.074 * edge) - 0.037,
          s * radial + c * width,
          light * (0.9 + 0.13 * edge + fold * 3.3),
        ];
      });
    }
  }
}

// Make the rows of cups follow the curved growing margin.
export function mapPavona({ position, uv }, detail) {
  const count = bladeSides[detail],
    rows = bladeRows[detail];
  for (let i = 0; i < position.count; i++) {
    const row = Math.floor(i / count),
      leaf = Math.floor(row / rows.length);
    const u = cos(((i % count) * 2 * Math.PI) / count);
    const [t] = rows[row % rows.length];
    uv.setXY(
      i,
      leaf * 0.72 + u * (0.11 + 0.094 * t),
      t * 0.48 + 0.002 * sin(4 * u + leaf),
    );
  }
}
