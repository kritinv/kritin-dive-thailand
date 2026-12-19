import * as THREE from "three";
import { generator } from "../../../environment/terrain.js";

// A pleated gorgonian. Fine interlocking branches are baked into its
// curved membrane so the same delicate silhouette survives at every scale.
export function fanTexture(siteIndex) {
  const spotted = siteIndex === 18;
  const peach = siteIndex === 0;
  const width = 768,
    height = 512;
  const pixels = new Uint8Array(width * height * 4);
  const random = generator(55);
  const bud = generator(449);
  // Bake individual polyps on the outer twigs without changing the seeded
  // branch paths. Each has a pale raised lip and a darker feeding opening.
  function polyp(x, y, r) {
    for (let j = Math.floor(y - r); j <= y + r; j++) {
      if (j < 0 || j >= height) continue;
      for (let i = Math.floor(x - r); i <= x + r; i++) {
        if (i < 0 || i >= width) continue;
        const d = ((i - x) ** 2 + (j - y) ** 2) / (r * r);
        if (d > 1) continue;
        const p = (i + j * width) * 4;
        const rim = 1 - Math.abs(d - 0.42);
        pixels[p] = 108 + 145 * rim;
        pixels[p + 1] = 65 + 161 * rim;
        pixels[p + 2] = 61 + 136 * rim;
        pixels[p + 3] = 255;
      }
    }
  }
  function stroke(a, b, radius, brightness) {
    const [x, y] = a,
      dx = b[0] - x,
      dy = b[1] - y;
    const steps = Math.ceil(Math.hypot(dx, dy));
    for (let k = 0; k < steps; k++) {
      const cx = x + (dx * k) / steps,
        cy = y + (dy * k) / steps;
      const r = radius * (0.84 + 0.38 * random());
      for (let j = Math.floor(cy - r); j <= cy + r; j++) {
        if (j < 0 || j >= height) continue;
        for (let i = Math.floor(cx - r); i <= cx + r; i++) {
          if (i < 0 || i >= width) continue;
          const d = ((i - cx) ** 2 + (j - cy) ** 2) / (r * r);
          if (d > 1) continue;
          const n = (j * width + i) * 4;
          const c = Math.min(
            255,
            (1 - d * 0.68) * brightness + random() * (spotted ? 5 : 32),
          );
          pixels[n] = c;
          pixels[n + 1] = c * (spotted ? 0.91 : 0.72 + random() * 0.28);
          pixels[n + 2] = c * (spotted ? 1 : peach ? 0.93 : 0.78);
          pixels[n + 3] = 255;
        }
      }
    }
  }
  function tendril(p, angle, length, radius, level) {
    let heading = angle;
    for (let k = 0; k < length; k++) {
      heading += (random() - 0.5) * 0.42 - 0.095 * (heading - angle);
      const q = [p[0] + 7 * Math.sin(heading), p[1] + 7 * Math.cos(heading)];
      const r = radius * (1.1 - (0.55 * k) / length);
      // Hin Wong's dark skeleton carries small light polyps on its outer
      // branchlets. Keep the dots distinct when seen from close up.
      stroke(
        p,
        q,
        r,
        spotted ? 4 + level * 4 : 143 + level * 28 + random() * 40,
      );
      if (spotted && level > 0 && (k + 1 >= length || random() < 0.49)) {
        const side = random() < 0.5 ? -1 : 1;
        const x = q[0] + side * r * Math.cos(heading);
        const y = q[1] - side * r * Math.sin(heading);
        stroke([x, y], [x, y + 1], 1.75 + random() * 1.55, 245);
      }
      if (!spotted && level === 2 && bud() < 0.29) {
        const reach = (bud() < 0.5 ? -1 : 1) * (0.74 * r + 0.34);
        polyp(
          q[0] + Math.cos(heading) * reach,
          q[1] - Math.sin(heading) * reach,
          1.2 + bud() * 1.2,
        );
      }
      if (level < 2 && k % 3 === 1) {
        const side = random() < 0.5 ? -1 : 1;
        tendril(
          q,
          heading + side * (0.57 + random() * 0.69),
          4 + random() * 6,
          r * 0.73,
          level + 1,
        );
      }
      p = q;
    }
  }
  const stems = spotted ? 17 : peach ? 31 : 26;
  for (let i = 0; i < stems; i++) {
    const x = ((i + 0.5) * width) / stems;
    tendril(
      [x, 38 + random() * 18],
      (random() - 0.5) * 0.11,
      49 + random() * 14,
      peach ? 6.15 : 5.1,
      0,
    );
    stroke([x, 0], [x, 62], 17, spotted ? 3 : 120);
  }
  if (peach || spotted) {
    // Break the straight boundary where the outer twigs reach the UV edge.
    for (let y = 0; y < height; y++) {
      const edge = 16 + 9 * Math.cos(0.12 * y) + 5 * Math.sin(0.38 * y);
      const row = width * y;
      pixels.fill(0, row * 4, (row + Math.ceil(edge)) * 4);
      pixels.fill(
        0,
        (row + width - Math.ceil(32 - edge)) * 4,
        (row + width) * 4,
      );
    }
  }
  const texture = new THREE.DataTexture(pixels, width, height);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

export function seaFan(detail, siteIndex) {
  const geometry = new THREE.PlaneGeometry(
    1,
    1,
    [8, 14, 24][detail],
    [3, 6, 12][detail],
  );
  const { position, uv } = geometry.attributes;
  const colors = [];
  for (let i = 0; i < position.count; i++) {
    const t = uv.getY(i),
      a = (uv.getX(i) - 0.5) * 2.57;
    const r =
      0.022 +
      0.94 * t * (1 + 0.076 * Math.sin(8 * a) + 0.045 * Math.cos(15 * a));
    const x = Math.sin(a) * r;
    const y = Math.cos(a) * r + 0.24 * t - 0.065;
    const z =
      (0.1 * Math.sin(5 * a + 3 * t) + 0.074 * Math.sin(13 * a + 1.6 * t)) * r;
    if (siteIndex === 0) position.setXYZ(i, x * 1.18, y, z * 0.74);
    else position.setXYZ(i, x, y, z);
    const value = 0.23 + t * 2.2;
    if (siteIndex === 18) colors.push(value * 0.84, value, value * 1.13);
    else colors.push(value * 1.29, value, value * 0.91);
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}
