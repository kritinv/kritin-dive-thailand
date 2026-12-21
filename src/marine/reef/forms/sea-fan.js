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
  const arc =
    0.018 * Math.sin(11 * t + phase) +
    0.032 * t * Math.cos(phase) +
    0.008 * Math.cos(24 * t - phase);
  const side = column % 2 ? 1 : -1;
  const split = Math.max(0, t - 0.25);
  return (
    column / 8 +
    arc +
    (fork ? side * split * (0.166 + 0.044 * Math.cos(17 * t + phase)) : 0)
  );
}

// A pleated gorgonian. Fine interlocking branches are baked into its
// curved membrane so the same delicate silhouette survives at every scale.
export function fanTexture(siteIndex) {
  const spotted = siteIndex === 18;
  // Broad fans carry a looser, longer mesh than upright colonies.
  const longCells = [0, 24, 26, 27].includes(siteIndex);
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
  // One filtered tile holds pigment, tissue height, polyp tissue and
  // coverage. Stamp the polyps last so a later stroke cannot bury them.
  const buds = [];
  function polyp(x, y, r, open) {
    x *= 2;
    y *= 2;
    r *= 2;
    for (let j = Math.floor(y - r); j <= y + r; j++) {
      if (j < 0 || j >= h) continue;
      for (let i = Math.floor(x - r); i <= x + r; i++) {
        if (i < 0 || i >= w) continue;
        const u = (i - x) / r,
          v = (j - y) / r;
        const d = u * u + v * v;
        if (d > 1) continue;
        // Eight short lobes surround a recessed centre. On a closed
        // polyp only the low dome and the circular aperture remain.
        const rays = open ? 0.5 + 0.5 * Math.cos(8 * Math.atan2(v, u) + x) : 1;
        if (d > 0.42 + 0.58 * rays) continue;
        const p = (i + j * w) * 4;
        const rim = Math.max(0, 1 - Math.abs(d - 0.2) * 1.52);
        const mouth = Math.min(1, d * 18);
        pixels[p] = 84 + 124 * mouth * (0.55 + 0.45 * rim);
        pixels[p + 1] = 48 + 203 * mouth * rim;
        pixels[p + 2] = (open ? 252 : 143) * mouth * (0.46 * rim + 0.54 * rays);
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
        // The convex cross section shades the sides of each branch.
        // At junctions the higher of the two surfaces stays continuous.
        const round = Math.sqrt(1 - d);
        const relief = (168 + Math.min(61, 19 * radius)) * round;
        if (pixels[n + 1] > relief) continue;
        pixels[n] = Math.min(
          255,
          brightness * (0.83 + 0.17 * round) + grain() * (spotted ? 6 : 18),
        );
        pixels[n + 1] = relief;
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
      scale: 0.78 + random() * 0.53,
      tone:
        0.89 + 0.13 * Math.cos(x * 0.058 + seed) + 0.065 * Math.sin(x * 0.14),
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
      const r =
        ray.scale *
        (1.02 + 3.4 * (1 - f) ** 3) *
        (1 + 0.12 * Math.sin(0.05 * x + 19 * f + seed));
      const value = spotted ? 25 : ray.tone * (151 + f * 37 + random() * 28);
      if (point) stroke(point, q, r, value);
      else if (y === 0) stroke([q[0], 0], q, 16, spotted ? 6 : 128);
      else stroke(rays[ray.parent].point, q, r, value);

      if (
        previous &&
        point &&
        previous.point &&
        random() < (longCells ? 0.4 : 0.57)
      ) {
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
      if (f > 0.12 && bud() < (spotted ? 0.36 : 0.64)) {
        const side = bud() < 0.5 ? 1 : -1;
        const open =
          bud() < 0.27 + 0.22 * Math.sin(0.04 * x + seed) * Math.cos(19 * f);
        buds.push([
          q[0] + side * r * 0.83,
          q[1],
          (spotted ? 1.23 : 0.68) + bud() * 0.68 + (open ? 0.81 : 0),
          open,
        ]);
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
        stroke(p, q, radius, spotted ? 31 : 121 + 86 * t);
        p = q;
      }
    }
  }
  for (const sample of buds) polyp(...sample);
  // Extend the pigment into empty pixels before generating mipmaps.
  // The height field remains zero in open water.
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const n = (y * w + x) * 4;

      if (!pixels[n + 3]) {
        pixels[n] = spotted ? 26 : 148;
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

// Light the twigs in view space. The shape under the torch follows the
// bent fan, including its reverse side. Use the same one texture lookup as
// a standard diffuse map, taking derivatives before the alpha test.
export function fanSurface(shader) {
  // The structural UVs trace each rib centre. Spread the surface sample
  // around its circumference so one polyp never paints a whole ring.
  shader.vertexShader =
    "attribute vec3 ribOffset; varying float fanStem;\n" +
    shader.vertexShader.replace(
      "#include <uv_vertex>",
      `
      #include <uv_vertex>
      fanStem=ribOffset.z;
      vMapUv+=ribOffset.xy*vec2(.014,.009);
    `,
    );
  shader.fragmentShader =
    "varying float fanStem;\n" +
    shader.fragmentShader
      .replace(
        "#include <map_fragment>",
        `
      vec4 fanTile=texture2D(map,vMapUv);
      vec3 fanDx=dFdx(-vViewPosition), fanDy=dFdy(-vViewPosition);
      float pixel=max(length(dFdx(vMapUv)),length(dFdy(vMapUv)));
      float resolved=1.-smoothstep(.0012,.0065,pixel);
      float fanHeight=fanTile.g*(.0014+.0006*fanTile.b);
      vec2 fanSlope=vec2(dFdx(fanHeight),dFdy(fanHeight));
      float crossSection=mix(.91,.36+.99*fanTile.g,resolved);
      float tissue=fanTile.r*(.32+.68*fanTile.r)*crossSection;
      // Three-dimensional ribs have their own round normals. Let a
      // little branch pigment through without cutting holes in the stem.
      float axial=mix(.033,.62,smoothstep(.13,.44,fanTile.r));
      tissue=mix(tissue,axial,fanStem*.67);
      diffuseColor.a*=max(fanTile.a,fanStem);
      diffuseColor.rgb*=mix(vec3(.71,.47,.39),vec3(1.,.96,.90),smoothstep(.06,.56,vMapUv.y))*tissue;
    `,
      )
      .replace(
        "#include <color_fragment>",
        `
      #include <color_fragment>
      // Raised feeding openings are paler than the supporting branch.
      // A darker axis remains visible between adjacent groups of polyps.
      float bud=fanTile.b*(.51+.49*resolved)*(1.-.59*fanStem);
      diffuseColor.rgb+=vec3(.68,.55,.43)*bud*bud;
    `,
      )
      .replace(
        "#include <normal_fragment_maps>",
        `
      #include <normal_fragment_maps>
      vec3 du=cross(fanDy,normal), dv=cross(normal,fanDx);
      float det=dot(fanDx,du);
      vec3 delta=(du*fanSlope.x+dv*fanSlope.y)*sign(det)/max(1.e-12,abs(det));
      normal=normalize(normal-resolved*(1.-.73*fanStem)*delta*inversesqrt(1.+dot(delta,delta)));
    `,
      );
}

export function seaFan(detail, siteIndex) {
  const { span, width, rise, curl, seed, ribs } = habit(siteIndex);
  const { sin, cos } = Math;
  const columns = [8, 16, 32][detail];
  const rows = [4, 8, 16][detail];
  const positions = [],
    uv = [],
    offsets = [],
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
  function vertex(p, u, t, shade, du = 0, dv = 0, stem = 0) {
    positions.push(p.x, p.y, p.z);
    uv.push(u, t);
    offsets.push(Math.round(127 * du), Math.round(127 * dv), 127 * stem);
    if (siteIndex === 18) colors.push(shade * 0.84, shade, shade * 1.13);
    else colors.push(shade * 1.29, shade, shade * 0.91);
  }
  for (let row = 0; row <= rows; row++) {
    for (let col = 0; col <= columns; col++) {
      const u = col / columns,
        t = row / rows;
      const i = row * (columns + 1) + col;
      // The fold in the membrane shelters the base of each branch.
      const fleck =
        0.095 * sin(26 * u - seed + 4 * t) + 0.059 * cos(19 * t + 8 * u);
      vertex(surface(u, t), u, t, (0.52 + 0.81 * t) * (1 + fleck));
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
          const girth = Math.min(1, radius / 0.017);
          vertex(p, u, t, 0.58 + 0.83 * t, girth * cos(a), girth * sin(a), 1);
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
  geometry.setAttribute(
    "ribOffset",
    new THREE.Int8BufferAttribute(offsets, 3, true),
  );
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}
