import * as T from "three";
import { generator } from "./terrain.js";

// Refract a regular field of light rays through a periodic patch of waves.
// The intensity at the receiver is the density of arriving rays. Folds in
// the ray field produce bright, narrow arcs separated by dim broad pools.
// This only runs once for the entire game. Reuse the slopes for animation.
let pixels;
const n = 512;
function trace() {
  const rng = generator(29771);
  const buffer = new Uint8ClampedArray(n * n * 4);
  const dx = new Float32Array(n * n),
    dz = new Float32Array(n * n);
  const flux = new Float32Array(n * n);
  const wave = Float32Array.from({ length: n }, (_, i) =>
    Math.cos((i * 2 * Math.PI) / n),
  );
  for (let j = 0; j < 29; j++) {
    const k = 3 + 11 * rng();
    const a = Math.PI * rng(),
      kx = Math.round(Math.cos(a) * k),
      kz = Math.round(Math.sin(a) * k);
    const phase = Math.floor(rng() * n);
    // Short ripples have smaller physical amplitudes.
    const magnitude = 0.026 * Math.pow(6 / k, 0.68);
    const sx = (magnitude * kx) / k,
      sz = (magnitude * kz) / k;
    for (let y = 0, i = 0; y < n; y++) {
      let p = phase + kz * y;
      for (let x = 0; x < n; x++, p += kx) {
        const c = wave[p & (n - 1)];
        dx[i] += sx * c;
        dz[i++] += sz * c;
      }
    }
  }
  // Local small-angle refraction at a representative depth of 7 metres.
  // Bilinear splatting conserves flux even at the periodic boundaries.
  for (let y = 0, i = 0; y < n; y++) {
    for (let x = 0; x < n; x++, i++) {
      const u = x + dx[i] * n * (7 / 5.6) * (1 - 1 / 1.333);
      const v = y + dz[i] * n * (7 / 5.6) * (1 - 1 / 1.333);
      const a = Math.floor(u),
        b = Math.floor(v);
      const s = u - a,
        t = v - b;
      const left = a & (n - 1),
        right = (a + 1) & (n - 1);
      const low = (b & (n - 1)) * n,
        high = ((b + 1) & (n - 1)) * n;
      flux[low + left] += (1 - s) * (1 - t);
      flux[high + left] += (1 - s) * t;
      flux[low + right] += s * (1 - t);
      flux[high + right] += s * t;
    }
  }
  for (let i = 0; i < flux.length; i++) {
    buffer[i * 4] = flux[i] * 40;
    buffer[i * 4 + 1] = 127.5 + dx[i] * 503;
    buffer[i * 4 + 2] = 127.5 + dz[i] * 503;
    buffer[i * 4 + 3] = 255;
  }
  return new Uint8Array(buffer.buffer);
}
export function causticMap() {
  pixels ??= trace();
  const map = new T.DataTexture(pixels, n, n);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = map.needsUpdate = true;
  return map;
}
