import * as THREE from "three";
import { generator } from "../../../environment/terrain.js";

// Give the fan a coherent architecture at every distance. A wide, open
// network fills the Similan boulder gaps. Other sites have narrower upright
// or curled fans. The precise arc and folds are interpretive.
// https://www.divetheworldthailand.com/similan-islands-diving-sites.php
function habit(site) {
  const seed = ((site ?? 0) + 1) * 2.74;
  const broad = [0, 24, 26, 27].includes(site);
  const upright = [18, 31, 41].includes(site);
  return {
    seed,
    span: broad ? 1.36 : upright ? 0.94 : 1.19 + 0.16 * Math.cos(seed),
    width: broad ? 1.13 : upright ? 0.88 : 1 + 0.13 * Math.sin(seed),
    rise: broad ? 0.14 : upright ? 0.41 : 0.245 + 0.08 * Math.sin(seed),
    curl: broad ? 0.078 : upright ? 0.129 : 0.098 + 0.025 * Math.cos(seed),
    ribs: broad ? [1, 2, 3, 4, 5, 6, 7] : [1, 3, 4, 5, 7],
  };
}

function ribEnd(column, seed) {
  return 0.51 + Math.sin(3.4 * column + seed) * 0.095;
}

// A pleated gorgonian. Fine interlocking branches are baked into its
// curved membrane so the same delicate silhouette survives at every scale.
export function fanTexture(siteIndex) {
  const spotted = siteIndex === 18;
  const peach = siteIndex === 0;
  const width = 768,
    height = 512;
  // Branch coordinates share the same 768 × 512 frame as the skeleton.
  // Supersample the fine twigs and polyps without changing the branch paths.
  const w = width * 2,
    h = height * 2;
  const pixels = new Uint8Array(w * h * 4);
  const grain = generator(318 + (siteIndex ?? 0));
  const { seed, ribs } = habit(siteIndex);
  const random = generator(55 + (siteIndex ?? 0) * 3083);
  const bud = generator(449);
  // Bake individual polyps on the outer twigs without changing the seeded
  // branch paths. Each has a pale raised lip and a darker feeding opening.
  function polyp(x, y, r) {
    x *= 2;
    y *= 2;
    r *= 2;
    for (let j = Math.floor(y - r); j <= y + r; j++) {
      if (j < 0 || j >= h) continue;
      for (let i = Math.floor(x - r); i <= x + r; i++) {
        if (i < 0 || i >= w) continue;
        const d = ((i - x) ** 2 + (j - y) ** 2) / (r * r);
        if (d > 1) continue;
        const p = (i + j * w) * 4;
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
    const steps = Math.ceil(1.5 * Math.hypot(dx, dy));
    for (let k = 0; k < steps; k++) {
      const cx = 2 * (x + (dx * k) / steps),
        cy = 2 * (y + (dy * k) / steps);
      const r = radius * (1.61 + 0.52 * grain());
      for (let j = Math.floor(cy - r); j <= cy + r; j++) {
        if (j < 0 || j >= h) continue;
        for (let i = Math.floor(cx - r); i <= cx + r; i++) {
          if (i < 0 || i >= w) continue;
          const d = ((i - cx) ** 2 + (j - cy) ** 2) / (r * r);
          if (d > 1) continue;
          const n = (j * w + i) * 4;
          const c = Math.min(
            255,
            (1 - d * 0.68) * brightness + grain() * (spotted ? 5 : 32),
          );
          pixels[n] = c;
          pixels[n + 1] = c * (spotted ? 0.91 : 0.72 + grain() * 0.28);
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
  const stems = spotted ? 14 : peach ? 24 : 18 + Math.round(3 * Math.cos(seed));
  for (let i = 0; i < stems; i++) {
    const x = ((i + 0.27 + random() * 0.46) * width) / stems;
    tendril(
      [x, 38 + random() * 18],
      (random() - 0.5) * 0.11,
      46 + random() * 16,
      peach ? 5.05 : 4.38,
      0,
    );
    stroke([x, 0], [x, 62], 17, spotted ? 3 : 120);
  }
  // The central strokes meet the 3D ribs at precisely the same UVs.
  // The ribs taper to smaller branches rather than ending in cut stubs.
  for (const column of ribs) {
    const x = (column * width) / 8;
    const end = height * ribEnd(column, seed);
    for (let y = 0; y < end; y += 6) {
      const t = y / end;
      stroke([x, y], [x, y + 6], 9.5 - 6.4 * t, spotted ? 11 : 131 + 70 * t);
    }
  }
  // Preserve open gaps between branchlets. Colour the clear texels so
  // a distant mip level averages the local pigment instead of black.
  for (let y = 0; y < h; y++) {
    const edge = 32 + 16 * Math.cos(0.06 * y) + 10 * Math.sin(0.19 * y);
    for (let x = 0; x < w; x++) {
      const n = (y * w + x) * 4;
      if (
        x < edge ||
        x > w - 64 + edge ||
        y > h - 24 - 18 * Math.cos(x * 0.065)
      )
        pixels[n + 3] = 0;
      if (!pixels[n + 3]) {
        pixels[n] = spotted ? 44 : 183;
        pixels[n + 1] = spotted ? 43 : 155;
        pixels[n + 2] = spotted ? 46 : peach ? 170 : 142;
      }
    }
  }
  const texture = new THREE.DataTexture(pixels, w, h);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

export function seaFan(detail, siteIndex) {
  const { span, width, rise, curl, seed, ribs } = habit(siteIndex);
  const { sin, cos } = Math;
  const columns = [8, 16, 32][detail];
  const rows = [4, 8, 16][detail];
  const positions = [],
    uv = [],
    colors = [],
    indices = [];
  const { Vector3 } = THREE;
  function surface(u, t) {
    const a = (2 * u - 1) * span;
    const radius =
      0.022 +
      t *
        (0.941 +
          0.064 * sin(8 * a + seed) +
          0.053 * cos(13 * a) +
          0.097 * sin(3 * a - seed));
    const x = sin(a) * radius * width + 0.075 * t * t * sin(seed);
    const y = cos(a) * radius + rise * t - 0.055;
    const z =
      curl *
      radius *
      (sin(4 * a + 3 * t + seed) + 0.62 * sin(10 * a + t) + t * cos(a - seed));
    return new Vector3(x, y, z);
  }
  function vertex(p, u, t, shade) {
    positions.push(p.x, p.y, p.z);
    uv.push(u, t);
    if (siteIndex === 18) colors.push(shade * 0.84, shade, shade * 1.13);
    else colors.push(shade * 1.29, shade, shade * 0.91);
  }
  for (let row = 0; row <= rows; row++) {
    for (let col = 0; col <= columns; col++) {
      const u = col / columns,
        t = row / rows;
      const i = row * (columns + 1) + col;
      vertex(surface(u, t), u, t, 0.35 + 1.94 * t);
      if (row && col) {
        const j = i - columns - 1;
        indices.push(j - 1, j, i, j - 1, i, i - 1);
      }
    }
  }
  // Keep the skeleton round in profile, including when looking down the
  // edge of a fan. Sample the sheet vertices so the two surfaces share
  // their arc, growth direction and current animation without extra draws.
  if (detail) {
    const sides = detail === 2 ? 6 : 4;
    for (const column of ribs) {
      const u = column / 8;
      const steps = Math.round(rows * ribEnd(column, seed));
      let previous;
      for (let row = 0; row <= steps; row++) {
        const t = row / rows;
        const centre = surface(u, t);
        const tangent = surface(u, t + 0.01)
          .sub(surface(u, t - 0.01))
          .normalize();
        const side = new Vector3(tangent.y, -tangent.x, 0).normalize();
        const front = side.clone().cross(tangent);
        const radius =
          0.002 + (column === 4 ? 0.027 : 0.017) * (1 - row / steps);
        const first = positions.length / 3;
        for (let i = 0; i < sides; i++) {
          const a = (2 * Math.PI * i) / sides;
          const p = centre
            .clone()
            .addScaledVector(side, radius * cos(a))
            .addScaledVector(front, radius * sin(a));
          vertex(p, u, t, 0.62 + 1.94 * t);
          if (row) {
            const j = (i + 1) % sides;
            indices.push(
              previous + i,
              first + i,
              first + j,
              previous + i,
              first + j,
              previous + j,
            );
          }
        }
        previous = first;
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}
