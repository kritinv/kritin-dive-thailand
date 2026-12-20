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

// The main stem and its daughter share a centre until the fourth near
// ring. Both the shaded texture and the swept skeleton follow this curve.
function ribU(column, t, seed, fork) {
  const phase = seed + column * 2.37;
  const arc = 0.013 * Math.sin(11 * t + phase) + 0.024 * t * Math.cos(phase);
  const side = column % 2 ? 1 : -1;
  return column / 8 + arc + (fork ? side * 0.148 * Math.max(0, t - 0.25) : 0);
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
  // A segment is shaded once across its width. Prevent a twig crossing
  // from carving a dark groove in the centre of the supporting branch.
  function stroke(a, b, radius, brightness) {
    const x = 2 * a[0],
      y = 2 * a[1];
    const dx = 2 * b[0] - x,
      dy = 2 * b[1] - y;
    const inv = 1 / Math.max(0.01, dx * dx + dy * dy);
    const r = 2 * radius;
    const x0 = Math.max(0, Math.ceil(x + Math.min(0, dx) - r));
    const x1 = Math.min(w - 1, x + Math.max(0, dx) + r);
    const y0 = Math.max(0, Math.ceil(y + Math.min(0, dy) - r));
    const y1 = Math.min(h - 1, y + Math.max(0, dy) + r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const t = Math.min(1, Math.max(0, ((i - x) * dx + (j - y) * dy) * inv));
        const d = ((i - x - dx * t) ** 2 + (j - y - dy * t) ** 2) / (r * r);
        if (d > 1) continue;
        const n = (j * w + i) * 4;
        const c = Math.min(
          255,
          (1 - d * 0.67) * brightness + grain() * (spotted ? 5 : 24),
        );
        if (pixels[n] > c) continue;
        pixels[n] = c;
        pixels[n + 1] = c * (spotted ? 0.91 : 0.8 + grain() * 0.2);
        pixels[n + 2] = c * (spotted ? 1 : peach ? 0.93 : 0.77);
        pixels[n + 3] = 255;
      }
    }
  }
  // Annella-like, elongated openings and small polyps along branchlets.
  // Shape reference only: https://www.vliz.be/imisdocs/publications/376279.pdf#page=158
  // The sheet is a radial projection. Divide a growing ray when there is
  // room for another, and fuse the neighbouring rays at uneven intervals.
  // A shorter group leaves a notch in the rim, never an isolated tip.
  const count = spotted ? 88 : peach ? 160 : 148;
  const rays = Array.from({ length: count }, (_, i) => {
    const x = 26 + ((i + 0.28 + random() * 0.42) * (width - 52)) / count;
    const age =
      i % 2 ? 0.29 + random() * 0.48 : i % 4 ? 0.08 + random() * 0.18 : 0;
    const edge =
      0.897 +
      0.042 * Math.sin(0.041 * x + seed) +
      0.029 * Math.sin(0.105 * x) +
      0.053 * random();
    const wound = Math.max(0, Math.cos(x * 0.026 + seed) - 0.915);
    return {
      x,
      parent: i % 2 ? i - 1 : i - 2,
      split: age * height,
      end: height * (edge - 1.48 * wound),
      scale: 0.87 + random() * 0.31,
      point: null,
    };
  });
  for (let y = 0; y < height; y += 6) {
    let previous;
    const f = y / height;
    for (const ray of rays) {
      if (y < ray.split || y > ray.end) {
        if (y > ray.end) previous = null;
        continue;
      }
      const { x, point } = ray;
      const lean =
        Math.sin(0.036 * x + f * 14 + seed) * 5 +
        Math.cos(35 * f + 0.09 * x) * 2.4;
      const q = [x + lean + random() * 2.8, y + random() * 5.5];
      const r = ray.scale * (1.01 + 3.7 * (1 - f) ** 3);
      const value = spotted ? 9 : 120 + f * 60 + random() * 34;
      if (point) stroke(point, q, r, value);
      else if (y === 0) stroke([q[0], 0], q, 16, spotted ? 6 : 128);
      else stroke(rays[ray.parent].point, q, r, value);

      if (previous && point && previous.point && random() < 0.48) {
        const backwards = random() < 0.45;
        const start = backwards ? point : previous.point;
        const end = backwards ? previous.next : q;
        const mid = [
          (start[0] + end[0]) * 0.5 + random() * 3 - 1.5,
          (start[1] + end[1]) * 0.5 + random() * 5 - 2.5,
        ];
        stroke(start, mid, r * 0.84, value);
        stroke(mid, end, r * 0.79, value);
      }
      if (f > 0.12 && bud() < (spotted ? 0.21 : 0.47)) {
        const side = bud() < 0.5 ? 1 : -1;
        polyp(
          q[0] + side * r * 0.89,
          q[1],
          spotted ? 1.55 + bud() * 1.5 : 0.85 + bud() * 0.93,
        );
      }
      ray.next = q;
      previous = ray;
    }
    for (const ray of rays) if (ray.next) ray.point = ray.next;
  }
  // Let the main veins taper into the mesh beyond their raised axes.
  for (const column of ribs) {
    for (const fork of [false, true]) {
      const start = fork ? 0.25 : 0;
      const end = fork ? 0.64 : ribEnd(column, seed) + 0.145;
      let p = [ribU(column, start, seed, fork) * width, start * height];
      for (let y = p[1] + 4; y <= height * end; y += 4) {
        const t = y / height;
        const q = [ribU(column, t, seed, fork) * width, y];
        const radius = 1.1 + ((fork ? 4.2 : 10.5) * (end - t)) / (end - start);
        stroke(p, q, radius, spotted ? 11 : 173 + 72 * t);
        p = q;
      }
    }
  }
  // Preserve open gaps between branchlets. Colour the clear texels so
  // a distant mip level averages the local pigment instead of black.
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const n = (y * w + x) * 4;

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
    function rib(column, fork) {
      const sides = fork ? 3 : detail === 2 ? 5 : 4;
      const start = fork ? rows / 4 : 0;
      const steps = fork ? rows / 2 : Math.round(rows * ribEnd(column, seed));
      let previous;
      for (let row = start; row <= steps; row++) {
        const t = row / rows;
        const u = ribU(column, t, seed, fork);
        // Interpolate along the actual row of the folded sheet. Evaluating
        // its smooth function directly can leave the rib floating above it.
        const col = Math.floor(u * columns);
        const first = row * (columns + 1) + col;
        const centre = new Vector3()
          .fromArray(positions, 3 * first)
          .lerp(
            new Vector3().fromArray(positions, 3 * (first + 1)),
            u * columns - col,
          );
        const tangent = surface(ribU(column, t + 0.01, seed, fork), t + 0.01)
          .sub(surface(ribU(column, t - 0.01, seed, fork), t - 0.01))
          .normalize();
        const side = new Vector3(tangent.y, -tangent.x, 0).normalize();
        const front = side.clone().cross(tangent);
        const radius =
          0.0015 +
          (fork ? 0.008 : column === 4 ? 0.027 : 0.017) *
            (1 - (row - start) / (steps - start));
        const ring = positions.length / 3;
        for (let i = 0; i < sides; i++) {
          const a = (2 * Math.PI * i) / sides;
          const p = centre
            .clone()
            .addScaledVector(side, radius * cos(a))
            .addScaledVector(front, radius * sin(a));
          vertex(p, u, t, 0.62 + 1.94 * t);
          if (row > start) {
            const j = (i + 1) % sides;
            indices.push(
              previous + i,
              ring + i,
              ring + j,
              previous + i,
              ring + j,
              previous + j,
            );
          }
        }
        previous = ring;
      }
    }
    for (const column of ribs) {
      rib(column, false);
      if (detail === 2) rib(column, true);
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
