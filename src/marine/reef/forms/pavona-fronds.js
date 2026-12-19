const { cos, sin, sqrt } = Math;

// Each row sets the fraction of blade height, pigment and half-thickness.
// Resolve the curves of the leaf edges before spending triangles at the root.
const bladeSides = [12, 32, 76];
const bladeRows = bladeSides.map((_, detail) => [
  [0, 0.22, 0.012],
  ...(detail === 2 ? [[0.24, 0.37, 0.007]] : []),
  ...(detail ? [[0.56, 0.56, 0.005]] : []),
  ...(detail === 2 ? [[0.79, 0.78, 0.003]] : []),
  ...(detail ? [[0.948, 1.02, 0.002]] : []),
  [1, 1.92, 0.00008],
]);

// Vertical, two-sided fronds. A pleat bends each leaf around its midrib.
// The growing edge has a broad shoulder and a finer, irregular scallop.
export function pavona(detail, ring) {
  const count = bladeSides[detail];
  for (let leaf = 0; leaf < (detail ? 7 : 5); leaf++) {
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
          0.036 * sin(5.1 * u + leaf + 1.3 * t) +
          0.012 * sin(9 * u - 0.6 * leaf);
        const scallop =
          0.031 * cos(5.3 * u + leaf * 3.1) + 0.01 * sin(12 * u + leaf);
        const radial =
          spread * (0.33 + 0.74 * t) +
          (0.093 * u * u + fold + 0.037 * sin(2.7 * leaf) * u) * t -
          sin(v) * thickness;
        const width = u * (0.085 + 0.147 * t) + 0.043 * t * sin(a + t);
        return [
          c * radial - s * width,
          t * (h + scallop + 0.087 * edge - 0.11 * u ** 4) - 0.037,
          s * radial + c * width,
          light * (0.84 + 0.17 * edge + fold * 3.3),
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
      leaf * 0.72 + u * (0.085 + 0.147 * t),
      t * 0.48 + 0.002 * sin(4 * u + leaf),
    );
  }
}
