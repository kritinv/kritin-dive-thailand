import * as T from "three";
import { generator } from "./terrain.js";

// One periodic, packed height field for near shots. R and G describe
// shell grit (height and signed exposure). B and A hold calcified cups
// (height and the open centre). The virtual tile spans about 90 cm.
// Keep these features in world space so the light can move across them.
export function seabedGrains() {
  const n = 512;
  const bytes = new Uint8Array(n * n * 4);
  for (let i = 1; i < bytes.length; i += 4) bytes[i] = 128;
  const random = generator(113864);
  const { smoothstep } = T.MathUtils;
  for (let patch = 0; patch < 210; patch++) {
    const x = random() * n,
      y = random() * n;
    const attached = patch < 84;
    const scale = 0.48 + random() * 0.73;
    const count = attached ? 4 + 11 * random() : 22;
    const drift = random() * Math.PI * 2;
    for (let j = 0; j < count; j++) {
      const size =
        scale *
        (attached ? 3.7 + random() ** 2 * 11 : 1.2 + random() ** 4 * 12);
      const u = x + (random() - 0.5) * (attached ? 50 : 92);
      const v = y + (random() - 0.5) * (attached ? 34 : 77);
      const angle = drift + random() * 3.8;
      const c = Math.cos(angle) / size,
        s = Math.sin(angle) / size;
      const stretch = attached ? 1 + random() * 0.49 : 1.2 + random() * 1.7;
      const tone = random();
      const span = size * 1.42;
      for (let b = Math.ceil(v - span); b <= v + span; b++) {
        const row = (b & (n - 1)) * n;
        for (let a = Math.ceil(u - span); a <= u + span; a++) {
          const dx = (a - u) * c + (b - v) * s;
          const dy = ((b - v) * c - (a - u) * s) * stretch;
          const k = 4 * (row + (a & (n - 1)));
          if (attached) {
            const r2 = dx * dx + dy * dy;
            if (r2 > 1.6) continue;
            const flutes = Math.cos(9 * Math.atan2(dy, dx) + tone * 6 + r2);
            const edge = r2 * (1 + 0.11 * flutes + dx * 0.17);
            const outer = 1 - smoothstep(edge, 0.24, 1.17);
            const opening = 1 - smoothstep(edge, 0.03, 0.295);
            const wall =
              outer * (1 - opening) * (0.82 + 0.11 * flutes + 0.06 * dy);
            if (wall + opening > (bytes[k + 2] + bytes[k + 3]) / 255) {
              bytes[k + 2] = Math.round(255 * wall);
              bytes[k + 3] = Math.round(255 * opening);
            }
          } else {
            // Broken, tapered flakes and half shells with growth rings.
            const arc = dy + 0.23 * dx * dx;
            const r2 = dx * dx + arc * arc * (1.12 + 0.52 * dx);
            if (r2 > 1.6) continue;
            const chip = 1 - smoothstep(r2, 0.33, 1);
            const groove = Math.sin(14 * (dx + 0.36 * dy * dy) + tone * 23);
            const h = chip * (0.55 + 0.25 * tone + 0.18 * groove);
            const shade = (1 - smoothstep(r2, 0.57, 1.58)) * (1 - chip);
            if (255 * h >= bytes[k]) {
              bytes[k] = Math.round(255 * h);
              bytes[k + 1] =
                128 +
                Math.round(124 * (chip * (1.28 * tone - 0.42) - 0.85 * shade));
            }
          }
        }
      }
    }
  }
  const tile = new T.DataTexture(bytes, n, n);
  tile.wrapS = tile.wrapT = T.RepeatWrapping;
  tile.minFilter = T.LinearMipmapLinearFilter;
  tile.magFilter = T.LinearFilter;
  tile.generateMipmaps = true;
  tile.needsUpdate = true;
  return tile;
}
