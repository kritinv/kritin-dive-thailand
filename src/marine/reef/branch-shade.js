import { Uint8BufferAttribute, Vector3 } from "three";

// Measure how much of the colony surrounds each branch. Only the shared
// prototype is baked. Even the distant mesh sees the same covering canopy.
export function bakeBranchShade(levels) {
  const shape = levels.at(-1);
  shape.computeBoundingBox();
  const box = shape.boundingBox;
  const span = box.getSize(new Vector3());
  const side = 26,
    plane = side * side;
  const scale = (side - 10) / Math.max(span.x, span.y, span.z, 0.001);
  const origin = box.min.clone().multiplyScalar(-scale).addScalar(4.5);
  let field = new Float32Array(plane * side);
  let scratch = new Float32Array(field.length);
  const { position } = shape.attributes;
  const indices = shape.index.array;
  const a = new Vector3(),
    b = new Vector3(),
    c = new Vector3(),
    centre = new Vector3();
  const cell = (x, y, z) => x + y * side + z * plane;
  // Accumulate area in cell units. Counting vertices would turn tiny
  // detailed corallites into larger occluders than whole stems.
  for (let i = 0; i < indices.length; i += 3) {
    a.fromBufferAttribute(position, indices[i]);
    b.fromBufferAttribute(position, indices[i + 1]);
    c.fromBufferAttribute(position, indices[i + 2]);
    centre
      .copy(a)
      .add(b)
      .add(c)
      .multiplyScalar(scale / 3)
      .add(origin)
      .round();
    const area = b.sub(a).cross(c.sub(a)).length() * 0.5 * scale * scale;
    field[cell(centre.x, centre.y, centre.z)] += area;
  }
  // Separable five-tap filter. Four empty cells around the occupied
  // region keep neighbouring slices independent during each pass.
  for (const d of [1, side, plane]) {
    for (let i = 2 * d; i < field.length - 2 * d; i++) {
      scratch[i] =
        (field[i - 2 * d] +
          field[i + 2 * d] +
          4 * (field[i - d] + field[i + d]) +
          6 * field[i]) /
        16;
    }
    [field, scratch] = [scratch, field];
  }
  function sample(x, y, z) {
    if (
      x < 0 ||
      y < 0 ||
      z < 0 ||
      x >= side - 1 ||
      y >= side - 1 ||
      z >= side - 1
    )
      return 0;
    const k = cell(Math.floor(x), Math.floor(y), Math.floor(z));
    x -= Math.floor(x);
    y -= Math.floor(y);
    z -= Math.floor(z);
    const row = (i) => field[i] * (1 - x) + field[i + 1] * x;
    return (
      (1 - z) * ((1 - y) * row(k) + y * row(k + side)) +
      z * ((1 - y) * row(k + plane) + y * row(k + plane + side))
    );
  }
  for (const geometry of levels) {
    const { position, normal } = geometry.attributes;
    const shade = new Uint8Array(position.count);
    for (let i = 0; i < position.count; i++) {
      const { x, y, z } = a
        .fromBufferAttribute(position, i)
        .multiplyScalar(scale)
        .add(origin);
      // Sample just outside the tissue to avoid the branch itself,
      // then farther up the crown for shadow cast by the upper forks.
      const n = b.fromBufferAttribute(normal, i).multiplyScalar(1.68);
      const cover =
        sample(x + n.x, y + n.y, z + n.z) +
        0.66 * sample(x + 0.5 * n.x, y + 2.12, z + 0.5 * n.z) +
        0.38 * sample(x, y + 3.86, z);
      shade[i] = Math.round((255 * cover) / (cover + 0.64));
    }
    geometry.setAttribute(
      "branchShade",
      new Uint8BufferAttribute(shade, 1, true),
    );
  }
}
