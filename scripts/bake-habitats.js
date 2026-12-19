// Optional asset authoring utility. Run with Sharp 0.35 installed.
// Each tile stores erosion, cavity and grain signals for the rock shader.
import sharp from "sharp";
import { generator } from "../src/environment/terrain.js";
const size = 1024;
function field(seed) {
  const rng = generator(seed);
  const a = Float32Array.from({ length: 256 * 256 }, () => rng() - 0.5);
  return (u, v, n) => {
    const x = u * n,
      y = v * n,
      i = Math.floor(x),
      j = Math.floor(y);
    let t = x - i,
      b = y - j;
    t = t * t * (3 - 2 * t);
    b = b * b * (3 - 2 * b);
    const first = (((j % n) + n) % n) * 256,
      next = ((((j + 1) % n) + n) % n) * 256;
    const l = ((i % n) + n) % n,
      r = (l + 1) % n;
    return (
      (a[first + l] * (1 - t) + a[first + r] * t) * (1 - b) +
      (a[next + l] * (1 - t) + a[next + r] * t) * b
    );
  };
}
for (const [k, name] of [
  "granite-veins",
  "limestone-karst",
  "volcanic-tuff",
  "reef-rubble",
].entries()) {
  const f = field(510 + k),
    rgb = Buffer.alloc(size * size * 3);
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const u = i / size,
        v = j / size;
      const t = f(u, v, 8),
        n = f(v, u, 32),
        g = f(u, v, 128),
        s = f(v, u, 256);
      const a = u + 0.042 * t + 0.009 * n + 0.002 * g,
        b = v + 0.058 * n + 0.004 * s;
      const band = f(a, b, 16),
        small = f(a, b, 64);
      const { abs, cos, max } = Math;
      let h, pits, grain;
      if (k === 0) {
        const seam = max(
          0,
          1 - abs(0.4 * t + 0.29 * n + 0.15 * g + 0.07 * s) * 27,
        );
        h = 0.53 + seam * 0.4 + 0.26 * g + 0.21 * s;
        pits = 0.52 - 0.31 * seam - 0.45 * s;
        grain = 0.5 + 0.61 * g + 0.33 * s;
      } else if (k === 1) {
        const hole = max(0, -0.15 + 1.7 * band + 0.48 * small + 0.3 * s);
        h = 0.59 - 0.85 * hole + 0.28 * g + 0.23 * small;
        pits = 0.34 + 0.95 * hole;
        grain = 0.51 + 0.31 * small + 0.35 * s;
      } else if (k === 2) {
        const layer = cos(
          (v * 19 + u * 4 + 0.62 * t + 0.09 * n + 0.025 * s) * Math.PI * 2,
        );
        h = 0.51 + 0.15 * layer + 0.26 * band + 0.24 * s;
        pits = 0.53 + 0.23 * small - 0.15 * layer;
        grain = 0.5 + 0.46 * g + 0.43 * n;
      } else {
        const chip = max(0, 1 - abs(small + 0.13 * g + 0.034 * n) * 9);
        h = 0.46 + 0.5 * small + 0.31 * chip + 0.19 * s;
        pits = 0.51 - 0.37 * chip - 0.26 * small;
        grain = 0.49 + 0.4 * s - 0.42 * small;
      }
      let off = (j * size + i) * 3;
      for (const c of [h, pits, grain])
        rgb[off++] = Math.max(0, Math.min(255, Math.round(c * 255)));
    }
  await sharp(rgb, { raw: { width: size, height: size, channels: 3 } })
    .jpeg({ quality: 90, chromaSubsampling: "4:4:4" })
    .toFile("assets/textures/" + name + ".jpg");
}
