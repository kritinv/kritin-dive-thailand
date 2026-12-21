import { BufferAttribute, Vector3 } from "three";

// Wall anchors and solid landmarks share world coordinates. A top-down
// shade map would put the same dark spot on every level of a swim-through.
// Bake only onto the supporting surface, before the first GPU upload.
export function bakeRockShade(scene, siteIndex) {
  const { landmarkGeometry: geometry, rockColonies } = scene.userData;
  if (!geometry || [9, 10, 11, 40, 44].includes(siteIndex)) return;
  const mesh = scene.children.find((child) => child.geometry === geometry);
  if (!mesh) return;
  const { position, normal } = geometry.attributes;
  const n = position.count;
  const shade = new Uint8Array(n);
  // A linked list per cubic metre bounds the work to nearby vertices.
  // The temporary index is released after baking.
  const cells = new Map();
  const next = new Int32Array(n);
  const key = (x, y, z) => x + 1024 * y + 1048576 * z;
  const v = new Vector3(),
    delta = new Vector3(),
    axis = new Vector3();
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(position, i).floor();
    const id = key(v.x, v.y, v.z);
    next[i] = cells.get(id) ?? -1;
    cells.set(id, i);
  }
  // Fade undersampled footprints. A lone dark vertex on a large face
  // otherwise turns a small sponge's shadow into a metre-long triangle.
  const edge = new Float32Array(n);
  function measure(a, b) {
    const d = v
      .fromBufferAttribute(position, a)
      .distanceToSquared(delta.fromBufferAttribute(position, b));
    edge[a] = Math.max(edge[a], d);
    edge[b] = Math.max(edge[b], d);
  }
  const faces = geometry.index.array;
  for (let i = 0; i < faces.length; i += 3) {
    measure(faces[i], faces[i + 1]);
    measure(faces[i + 1], faces[i + 2]);
    measure(faces[i + 2], faces[i]);
  }
  const candidates = [];
  function paint(p, scale, transform, stone = false) {
    if (scale < 0.085) return;
    const width = v.setFromMatrixColumn(transform, 0).length();
    const depth = v.setFromMatrixColumn(transform, 2).length();
    const reach = Math.min(1.15, 0.14 + 0.72 * Math.sqrt(width * depth));
    const r2 = reach * reach;
    candidates.length = 0;
    // A fan can grow upwards along a vertical wall. Take the support
    // normal from the closest point on the mesh, not the fan's stem.
    let nearest = -1,
      best = r2;
    for (let z = Math.floor(p.z - reach); z <= p.z + reach; z++)
      for (let y = Math.floor(p.y - reach); y <= p.y + reach; y++)
        for (let x = Math.floor(p.x - reach); x <= p.x + reach; x++) {
          let i = cells.get(key(x, y, z)) ?? -1;
          for (; i !== -1; i = next[i]) {
            const d = v.fromBufferAttribute(position, i).distanceToSquared(p);
            if (d >= r2) continue;
            candidates.push(i);
            if (d < best) {
              best = d;
              nearest = i;
            }
          }
        }
    if (nearest < 0) return;
    if (stone) axis.setFromMatrixColumn(transform, 1).normalize();
    else axis.fromBufferAttribute(normal, nearest).normalize();
    for (const i of candidates) {
      const facing = axis.dot(v.fromBufferAttribute(normal, i));
      if (facing <= 0) continue;
      delta.fromBufferAttribute(position, i).sub(p);
      const h = axis.dot(delta);
      const k = 1 - (delta.lengthSq() + 7 * h * h) / r2;
      if (k <= 0) continue;
      const weight = Math.min(1, scale * 4, (1.6 * r2) / edge[i]);
      const amount = weight * (stone ? 0.58 * k : 0.86 * k * k) * facing;
      shade[i] += Math.round((255 - shade[i]) * amount);
    }
  }
  for (const { p, scale, transform } of rockColonies ?? [])
    paint(p, scale, transform);
  geometry.setAttribute("rootShade", new BufferAttribute(shade, 1, true));
  mesh.material.userData.rootShade = true;
  return paint;
}
