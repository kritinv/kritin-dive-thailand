import { BufferAttribute, DynamicDrawUsage, Mesh, PlaneGeometry } from "three";

// A movable 12 m patch replaces exactly the covered half-metre cells.
// It follows the camera in whole cells. Outside a 4 m sphere its vertices
// lie on the original triangles so moving the patch has no visible edge.
const cells = 24;
const samples = 8;
const width = cells * samples;
const attributes = ["position", "normal", "color", "rockAmount"];

function fineGrid(material) {
  const geometry = new PlaneGeometry(1, 1, width, width);
  geometry.deleteAttribute("uv");
  for (const [name, size] of [
    ["color", 3],
    ["rockAmount", 1],
  ]) {
    geometry.setAttribute(
      name,
      new BufferAttribute(new Float32Array((width + 1) ** 2 * size), size),
    );
  }
  for (const name of attributes)
    geometry.attributes[name].setUsage(DynamicDrawUsage);
  // Stitch each outer edge to the parent grid. Collapse the seven extra
  // edge vertices onto its endpoints so even grazing views have no gaps.
  const indices = geometry.index.array;
  for (let i = 0; i < indices.length; i++) {
    let x = indices[i] % (width + 1);
    let z = (indices[i] - x) / (width + 1);
    if (!x || x === width) z = Math.round(z / samples) * samples;
    if (!z || z === width) x = Math.round(x / samples) * samples;
    indices[i] = z * (width + 1) + x;
  }
  geometry.setAttribute(
    "refine",
    new BufferAttribute(new Uint8Array((width + 1) ** 2).fill(1), 1),
  );
  geometry.setAttribute(
    "curvature",
    new BufferAttribute(new Int8Array((width + 1) ** 2), 1, true).setUsage(
      DynamicDrawUsage,
    ),
  );
  const patch = new Mesh(geometry, material);
  patch.name = "Near reef";
  patch.frustumCulled = false;
  patch.castShadow = patch.receiveShadow = true;
  return patch;
}

// Interpolate the original two triangles independently. Bilinear sampling
// would round steep ledges and open cracks against the coarse neighbouring tile.
function subdivide(src, dst, x, z, srcStride, start, end, size) {
  const row = srcStride * size;
  for (let j = start.z; j <= end.z; j++) {
    const v = (j % samples) / samples;
    const next = Math.floor(j / samples) + z;
    let out = (j * (width + 1) + start.x) * size;
    for (let i = start.x; i <= end.x; i++) {
      const u = (i % samples) / samples;
      const k = (next * srcStride + Math.floor(i / samples) + x) * size;
      if (u === 0 && v === 0) {
        for (let a = k; a < k + size; a++) dst[out++] = src[a];
      } else if (u + v <= 1) {
        for (let a = k; a < k + size; a++)
          dst[out++] =
            src[a] * (1 - u - v) +
            (u ? src[a + size] * u : 0) +
            (v ? src[a + row] * v : 0);
      } else {
        for (let a = k; a < k + size; a++)
          dst[out++] =
            src[a + row + size] * (u + v - 1) +
            src[a + size] * (1 - v) +
            src[a + row] * (1 - u);
      }
    }
  }
}

// A normal turning along an edge predicts its signed bend. Blend the
// three edge bows with barycentric weights, so a shared edge is independent
// of either triangle's third vertex. Retain the actual collision positions
// in the CPU grid. The shader fades the bow and the stone cuts together.
function contour({ position, normal, curvature }) {
  const p = position.array,
    n = normal.array,
    bend = curvature.array;
  const row = width + 1,
    band = row * samples;
  function edge(i, j) {
    i *= 3;
    j *= 3;
    const turn =
      (p[j] - p[i]) * (n[j] - n[i]) +
      (p[j + 1] - p[i + 1]) * (n[j + 1] - n[i + 1]) +
      (p[j + 2] - p[i + 2]) * (n[j + 2] - n[i + 2]);
    // Half the edge-normal change times its span, in 45 mm units.
    // Limit individual edges before blending to soften abrupt cliffs.
    return Math.max(-3, Math.min(3, turn / 0.09));
  }
  for (let z = 0; z < width; z += samples) {
    for (let x = 0; x < width; x += samples) {
      const a = z * row + x,
        b = a + samples,
        c = a + band,
        d = b + band;
      const ab = edge(a, b),
        ac = edge(a, c),
        bc = edge(b, c),
        bd = edge(b, d),
        cd = edge(c, d);
      for (let j = 0; j < samples; j++) {
        const v = j / samples;
        for (let i = 0; i < samples; i++) {
          const u = i / samples;
          const bow =
            u + v <= 1
              ? (1 - u - v) * (u * ab + v * ac) + u * v * bc
              : (u + v - 1) * ((1 - v) * bd + (1 - u) * cd) +
                (1 - u) * (1 - v) * bc;
          // The three pairwise products sum to at most 1/3.
          bend[a + j * row + i] = Math.round(127 * bow);
        }
      }
    }
  }
  // Keep unused vertices on the collapsed rim neutral too.
  bend.fill(0, 0, row);
  for (let j = 0; j < width; j++) bend[j * row] = 0;
  curvature.needsUpdate = true;
}

export function nearReef(
  scene,
  patches,
  bound,
  step,
  n,
  chunk,
  heights,
  weights,
) {
  const columns = Math.ceil(n / chunk);
  const covered = new Map();
  // All coarse tiles share one zero attribute. Only the fine patch needs
  // its own byte per vertex, updated when it moves a whole cell.
  const flat = new BufferAttribute(new Int8Array((chunk + 1) ** 2), 1, true);
  for (const tile of patches) tile.geometry.setAttribute("curvature", flat);
  let patch, left, top, lastY;
  return function update(eye, enabled = true) {
    const x = Math.round((eye.x + bound) / step) - cells / 2;
    const z = Math.round((eye.z + bound) / step) - cells / 2;
    const inside =
      enabled &&
      eye.y < 0.5 &&
      x >= 0 &&
      z >= 0 &&
      x + cells <= n &&
      z + cells <= n;
    if (
      inside &&
      Math.abs(x - left) <= 2 &&
      Math.abs(z - top) <= 2 &&
      Math.abs(eye.y - lastY) < 1.5
    )
      return;
    if (!inside && left === undefined) return;
    for (const [attribute, original] of covered) {
      attribute.array.set(original);
      attribute.needsUpdate = true;
    }
    covered.clear();
    if (patch) patch.visible = false;
    left = undefined;
    if (!inside) return;
    left = x;
    top = z;
    lastY = eye.y;
    // Avoid uploads over open water and bare sand. Check each cell's
    // vertical interval, including cliffs whose corners straddle the eye.
    let close = false;
    for (let j = z; j < z + cells && !close; j++) {
      for (let i = x; i < x + cells; i++) {
        const k = j * (n + 1) + i,
          l = k + n + 1;
        if (!(weights[k] || weights[k + 1] || weights[l] || weights[l + 1]))
          continue;
        if (
          Math.max(heights[k], heights[k + 1], heights[l], heights[l + 1]) >=
            eye.y - 6 &&
          Math.min(heights[k], heights[k + 1], heights[l], heights[l + 1]) <=
            eye.y + 6
        ) {
          close = true;
          break;
        }
      }
    }
    if (!close) return;
    if (!patch) {
      patch = fineGrid(patches[0].material);
      scene.add(patch);
    }
    patch.visible = true;
    const target = patch.geometry.attributes;
    for (let row = Math.floor(z / chunk); row * chunk < z + cells; row++) {
      for (let col = Math.floor(x / chunk); col * chunk < x + cells; col++) {
        const tile = patches[row * columns + col].geometry;
        const w = tile.parameters.widthSegments,
          h = tile.parameters.heightSegments;
        const a = x - col * chunk,
          b = z - row * chunk;
        const start = {
          x: Math.max(0, -a) * samples,
          z: Math.max(0, -b) * samples,
        };
        const end = {
          x: Math.min(cells, w - a) * samples,
          z: Math.min(cells, h - b) * samples,
        };
        for (const name of attributes) {
          const src = tile.attributes[name];
          subdivide(
            src.array,
            target[name].array,
            a,
            b,
            w + 1,
            start,
            end,
            src.itemSize,
          );
        }
        // Degenerate the covered faces, retaining one reusable index buffer
        // per base tile. Restore it as soon as the camera leaves.
        const index = tile.index;
        covered.set(index, index.array.slice());
        for (let j = Math.max(0, b); j < Math.min(h, b + cells); j++) {
          index.array.fill(
            0,
            6 * (j * w + Math.max(0, a)),
            6 * (j * w + Math.min(w, a + cells)),
          );
        }
        index.needsUpdate = true;
      }
    }
    contour(target);
    for (const name of attributes) target[name].needsUpdate = true;
    patch.geometry.boundingSphere = null;
  };
}
