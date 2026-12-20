// Project the static collision mesh into chart space once at load time.
// Keep the bottom separate from the first surface. A bridge or a cave roof
// can span navigable water. The chart never replaces the 3D collision mesh.
export function surfaceDepths(geometry, radius, size) {
  const result = new Float32Array(size * size).fill(Infinity);
  const vertices = geometry.attributes.position.array;
  const indices = geometry.index.array;
  const scale = size / (2 * radius);
  const origin = size / 2 - 0.5;
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i] * 3,
      b = indices[i + 1] * 3,
      c = indices[i + 2] * 3;
    const x = vertices[a] * scale + origin,
      z = vertices[a + 2] * scale + origin;
    const u = (vertices[b] - vertices[a]) * scale;
    const v = (vertices[b + 2] - vertices[a + 2]) * scale;
    const w = (vertices[c] - vertices[a]) * scale;
    const h = (vertices[c + 2] - vertices[a + 2]) * scale;
    const det = u * h - w * v;
    if (Math.abs(det) < 1e-10) continue;
    const left = Math.max(0, Math.ceil(x + Math.min(0, u, w)));
    const right = Math.min(size - 1, Math.floor(x + Math.max(0, u, w)));
    const top = Math.max(0, Math.ceil(z + Math.min(0, v, h)));
    const bottom = Math.min(size - 1, Math.floor(z + Math.max(0, v, h)));
    const y = vertices[a + 1];
    for (let row = top; row <= bottom; row++) {
      for (let col = left; col <= right; col++) {
        const s = ((col - x) * h - (row - z) * w) / det;
        const t = ((row - z) * u - (col - x) * v) / det;
        if (s < -1e-7 || t < -1e-7 || s + t > 1.0000001) continue;
        const depth =
          -y + s * (y - vertices[b + 1]) + t * (y - vertices[c + 1]);
        const k = row * size + col;
        if (depth < result[k]) result[k] = depth;
      }
    }
  }
  return result;
}

// On sand, ripples that just cross a contour level can generate hundreds
// of tiny rings. Average a small patch of sand for the isolines alone.
// The structure shading and teleport checks keep the original samples.
function sandContours(depths, size, radius) {
  const temp = new Float32Array(depths.length);
  function pass(input, output) {
    for (let row = 0; row < size; row++) {
      const start = row * size;
      let sum = 0;
      for (let i = 0; i < radius; i++) sum += input[start + i];
      for (let x = 0; x < size; x++) {
        if (x + radius < size) sum += input[start + x + radius];
        if (x > radius) sum -= input[start + x - radius - 1];
        const count = Math.min(size, x + radius + 1) - Math.max(0, x - radius);
        output[x * size + row] = sum / count;
      }
    }
  }
  pass(depths, temp);
  pass(temp, depths);
}

export function chartRelief(site, floor, geometry, size, pixels) {
  // The northern debris field extends beyond Hardeep's central reef.
  const radius = site.index === 40 ? 151 : site.radius;
  const wreck = [9, 10, 11, 40, 44].includes(site.index);
  const top = geometry && surfaceDepths(geometry, radius, size);
  const depths = new Float32Array(size * size);
  const cells = wreck && top ? new Float32Array(size * size) : depths;
  const step = (2 * radius) / size;
  for (let row = 0; row < size; row++) {
    const z = (row + 0.5) * step - radius;
    for (let col = 0; col < size; col++) {
      const x = (col + 0.5) * step - radius;
      const k = row * size + col;
      const bed = -floor(x, z);
      // Steel is shaded apart from the bottom contours. Contouring every
      // rail, mast and vertical plate obscures the outline of a wreck.
      depths[k] = bed;
      cells[k] = top ? Math.min(bed, top[k]) : bed;
    }
  }
  const delta = Math.max(1, Math.round(0.65 / step));
  for (let row = 0; row < size; row++) {
    const north = Math.max(0, row - delta) * size;
    const south = Math.min(size - 1, row + delta) * size;
    for (let col = 0; col < size; col++) {
      const k = row * size + col;
      const d = cells[k];
      const slope =
        cells[south + Math.min(size - 1, col + delta)] -
        cells[north + Math.max(0, col - delta)];
      const light = Math.tanh((slope * 0.48) / (delta * step));
      const shade = Math.min(
        1,
        Math.max(0, (1 - d / site.maxDepth + 0.27 * light) * 0.93),
      );
      const highlight = shade ** 3;
      const i = 4 * k;
      if (d < depths[k] - 0.15) {
        const edge =
          Math.max(
            cells[k - 1],
            cells[k + 1],
            cells[k - size],
            cells[k + size],
          ) >
          d + 0.95;
        const tone = edge ? 1 : Math.min(0.9, 0.23 + shade);
        pixels[i] = 35 + 169 * tone;
        pixels[i + 1] = 87 + 158 * tone;
        pixels[i + 2] = 109 + 143 * tone;
      } else {
        pixels[i] = d <= 0 ? 117 + 49 * light : 7 + 112 * highlight;
        pixels[i + 1] = d <= 0 ? 141 + 49 * light : 45 + 157 * shade;
        pixels[i + 2] =
          d <= 0 ? 104 + 35 * light : 70 + 133 * shade - 37 * highlight;
      }
      // Feather the outermost strip into the plain chart background.
      const rim = Math.min(row, col, size - 1 - row, size - 1 - col);
      pixels[i + 3] = Math.round(235 * Math.min(1, ((rim + 0.5) * 24) / size));
    }
  }
  if (wreck)
    sandContours(depths, size, Math.min(size - 1, Math.round(2 / step)));
  function obstruction(x, z) {
    if (!top || x < -radius || z < -radius || x >= radius || z >= radius)
      return Infinity;
    return top[
      Math.floor((z + radius) / step) * size + Math.floor((x + radius) / step)
    ];
  }
  return { radius, depths, obstruction };
}
