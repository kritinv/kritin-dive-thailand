import { Box3, Vector3 } from "three";

// Ellipsoids follow the visible crowns. Broad, thin plates leave water
// open underneath. Only nearby cells are queried during physics steps.
export function reefContact(colonies, meshes) {
  const cells = new Map(),
    cell = (x) => Math.floor(x / 2),
    key = (x, z) => x * 1024 + z;
  const bounds = new Box3(),
    half = new Vector3();
  const templates = meshes.map(({ mesh }) => {
    const g = mesh.geometry;
    if (!g.boundingBox) g.computeBoundingBox();
    return g.boundingBox;
  });
  for (const c of colonies) {
    if (c.crust || c.hull || c.speciesIndex === 6 || c.speciesIndex === 7)
      continue;
    bounds
      .copy(templates[c.renderIndex ?? c.speciesIndex])
      .applyMatrix4(c.transform);
    bounds.getSize(half).multiplyScalar(0.5);
    if (Math.max(half.x, half.y, half.z) < 0.15) continue;
    const center = bounds.getCenter(new Vector3());
    const soft = [0, 1, 5].includes(c.speciesIndex);
    const extent = soft ? 0.64 : 0.9;
    const rx = half.x * extent + 0.18,
      ry = half.y * extent + 0.16,
      rz = half.z * extent + 0.18;
    const shape = {
      x: center.x,
      y: center.y,
      z: center.z,
      rx,
      ry,
      rz,
      top: bounds.max.y,
      foot: bounds.min.y,
      width: half.x,
      depth: half.z,
    };
    for (let x = cell(center.x - rx); x <= cell(center.x + rx); x++)
      for (let z = cell(center.z - rz); z <= cell(center.z + rz); z++) {
        const id = key(x, z);
        if (!cells.has(id)) cells.set(id, []);
        cells.get(id).push(shape);
      }
  }
  // Project only the incoming part of the step onto the tangent.
  // Never eject a player using a close-up camera inside a colony.
  function resolve(p, previous) {
    for (let pass = 0; pass < 2; pass++) {
      const near = cells.get(key(cell(p.x), cell(p.z)));
      if (!near) return;
      for (const b of near) {
        const y = (p.y - b.y) / b.ry;
        if (Math.abs(y) >= 1) continue;
        const x = (p.x - b.x) / b.rx,
          z = (p.z - b.z) / b.rz;
        const d = x * x + y * y + z * z;
        if (d >= 1) continue;
        const nx = (previous.x - b.x) / (b.rx * b.rx),
          ny = (previous.y - b.y) / (b.ry * b.ry),
          nz = (previous.z - b.z) / (b.rz * b.rz);
        const approach =
          nx * (p.x - previous.x) +
          ny * (p.y - previous.y) +
          nz * (p.z - previous.z);
        if (approach >= 0) continue;
        const push = -approach / (nx * nx + ny * ny + nz * nz);
        p.x += nx * push;
        p.y += ny * push;
        p.z += nz * push;
      }
    }
  }
  // Routing must test the same crowns as a swimming diver, without
  // displacing the sample point or requiring a previous frame.
  resolve.contains = (p) => {
    const near = cells.get(key(cell(p.x), cell(p.z)));
    if (!near) return false;
    for (const b of near) {
      const y = (p.y - b.y) / b.ry;
      if (Math.abs(y) >= 1) continue;
      const x = (p.x - b.x) / b.rx,
        z = (p.z - b.z) / b.rz;
      if (x * x + y * y + z * z < 1) return true;
    }
    return false;
  };
  // A bottom-dweller needs the actual top of a colony, even where the
  // collision ellipsoid is soft. Sample the small neighbourhood of the
  // fish without adding any work to the schools high in the water.
  resolve.substrate = (x, z, bed, size) => {
    const edge = Math.min(0.48, 0.06 + size * 0.34);
    const margin = edge + 0.5;
    let upper = bed;
    for (let i = cell(x - margin); i <= cell(x + margin); i++)
      for (let j = cell(z - margin); j <= cell(z + margin); j++) {
        const near = cells.get(key(i, j));
        if (!near) continue;
        for (const b of near) {
          if (b.top <= upper || b.foot > bed + 1.3) continue;
          const d =
            Math.max(Math.abs(b.x - x) - b.width, Math.abs(b.z - z) - b.depth) -
            edge;
          if (d >= 0.5) continue;
          const t = Math.max(0, d * 2);
          const slope = t * t * (3 - 2 * t);
          upper = Math.max(upper, b.top + (bed - b.top) * slope);
        }
      }
    return upper;
  };
  return resolve;
}
