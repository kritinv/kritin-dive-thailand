import {
  Data3DTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RedFormat,
  RepeatWrapping,
  Vector3,
} from "three";
import { generator } from "./terrain.js";

// Grow a repeatable three-dimensional relief field while loading the site.
// Branches wrap through the boundary so a wall, ceiling and overhang all
// sample the same continuous structure. Only one byte per voxel is retained.
export function growReef(index, cover) {
  const size = 64,
    mask = size - 1;
  const field = new Uint8Array(size ** 3);
  const random = generator(68803 + index);
  function bud(p, radius) {
    const inv = 1 / (radius * radius);
    for (let z = Math.ceil(p.z - radius); z <= p.z + radius; z++) {
      const dz = (z - p.z) ** 2;
      for (let y = Math.ceil(p.y - radius); y <= p.y + radius; y++) {
        const dyz = dz + (y - p.y) ** 2;
        if (dyz * inv >= 1) continue;
        const row = ((z & mask) * size + (y & mask)) * size;
        for (let x = Math.ceil(p.x - radius); x <= p.x + radius; x++) {
          const r = (dyz + (x - p.x) ** 2) * inv;
          if (r >= 1) continue;
          const i = row + (x & mask);
          const v = (1 - r) * (1 - r);
          field[i] += Math.round((255 - field[i]) * v);
        }
      }
    }
  }
  const noise = new Vector3();
  const perturb = (dir, amount) =>
    dir
      .addScaledVector(
        noise.set(random() - 0.5, random() - 0.5, random() - 0.5),
        amount,
      )
      .normalize();
  function branch(p, dir, radius, steps, split) {
    for (let i = 0; i < steps; i++) {
      const tip = radius * (1 - (0.5 * i) / steps);
      p.addScaledVector(perturb(dir, 0.57), 0.48 * tip);
      bud(p, tip);
      if (split && i === Math.floor(steps * 0.46))
        branch(p.clone(), perturb(dir.clone(), 2.5), tip * 0.8, 6, false);
    }
  }
  for (let i = 0; i < 46 + 76 * cover; i++) {
    const p = new Vector3(random() * size, random() * size, random() * size);
    const radius = 2.2 + 2.1 * random();
    bud(p, radius * 1.55);
    for (let j = 0; j < 3; j++)
      branch(
        p.clone(),
        perturb(new Vector3(), 1),
        radius,
        7 + Math.floor(random() * 7),
        true,
      );
  }
  const texture = new Data3DTexture(field, size, size, size);
  texture.format = RedFormat;
  texture.wrapR = texture.wrapT = texture.wrapS = RepeatWrapping;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}
