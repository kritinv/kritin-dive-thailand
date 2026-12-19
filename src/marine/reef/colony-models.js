import * as THREE from "three";
import { generator } from "../../environment/terrain.js";
const TAU = 2 * Math.PI;
const up = new THREE.Vector3(0, 1, 0);
const point = (x, y, z) => new THREE.Vector3(x, y, z);
const forkSides = [-1, 1];

// Build one shared mesh per species and detail level. Rings may flare, fold
// back inwards (the inside of a sponge) or follow a branching skeleton.
function colonyMesh(grow, detail) {
  const positions = [],
    colors = [],
    uv = [],
    indices = [];
  function ring(count, previous, vertex, cap = false) {
    const first = positions.length / 3;
    for (let i = 0; i < count; i++) {
      const j = (i + 1) % count;
      if (cap) {
        indices.push(previous + i, first, previous + j);
        if (i > 0) continue;
      }
      const [x, y, z, light] = vertex((TAU * i) / count);
      positions.push(x, y, z);
      if (grow === anemone) uv.push(x + 0.32 * y, z - 0.08 * y);
      else if (grow === boulderCoral || grow === lobes || grow === leather)
        uv.push(x + 0.26 * y, z - 0.35 * y);
      else uv.push(2.3 * x + z, 2.3 * y + 1.7 * z);
      // Pigment shifts from the dark, warm foot to cooler pale growing tips.
      const mottling =
        Math.sin(x * 34 + 17 * z + 10 * y) * Math.cos(z * 23 - 4 * y);
      const warm = Math.max(0, 1 - light);
      colors.push(
        light * (1 + warm * 0.7 + mottling * 0.2),
        light * (1 - warm * 0.32),
        light * (1 + mottling * 0.15 + Math.max(0, light - 1) * 0.21),
      );
      if (previous !== undefined && !cap) {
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
    return first;
  }

  function branch(a, b, base, tip, shade, light, sides = 3, rounded = false) {
    const axis = b.clone().sub(a).normalize();
    const right = point(0, 0, 0)
      .crossVectors(axis, Math.abs(axis.z) < 0.9 ? point(0, 0, 1) : up)
      .normalize();
    const front = right.clone().cross(axis);
    let last;
    function section(p, r, value) {
      last = ring(
        sides,
        last,
        (angle) => {
          const v = p
            .clone()
            .addScaledVector(right, Math.cos(angle) * r)
            .addScaledVector(front, Math.sin(angle) * r);
          return [v.x, v.y, v.z, value];
        },
        r === 0,
      );
    }
    section(a, base, shade);
    const length = a.distanceTo(b);
    if (detail === 2 && length > 0.13) {
      // Keep the axes close to the daughter branch attachment points.
      const bend = grow === antlers ? Math.min(length, 0.155) : length;
      const middle = a
        .clone()
        .lerp(b, 0.49)
        .addScaledVector(right, Math.sin(b.x * 47 + b.y * 7) * bend * 0.128)
        .addScaledVector(front, Math.cos(b.z * 33) * bend * 0.108);
      const radius = (base + tip) * (grow === antlers ? 0.49 : 0.59);
      section(middle, radius, shade * 0.58 + light * 0.42);
    }
    section(b, tip, light);
    if (rounded) {
      if (
        detail === 2 &&
        (grow === softCoral || (grow === antlers && tip > 0.01))
      )
        section(
          b.clone().addScaledVector(axis, tip * 0.69),
          tip * 0.76,
          light * 1.18,
        );
      section(b.clone().addScaledVector(axis, tip * 0.96), 0, light * 1.37);
    }
  }

  // Two vertices per section let hundreds of fine tentacles react to the
  // current. Expand each section along its view-space width in the shader.
  const strands = [];
  function tentacle(path, phase) {
    if (!strands.length)
      for (let i = 0; i < positions.length / 3; i++) strands.push(0, 0, 0, 0);
    path.forEach(({ p, radius, light, t }, i) => {
      const previous = path[Math.max(0, i - 1)].p;
      const next = path[Math.min(path.length - 1, i + 1)].p;
      const tangent = next.clone().sub(previous).normalize();
      const k = positions.length / 3;
      for (const side of [-1, 1]) {
        positions.push(p.x, p.y, p.z);
        uv.push(t, phase);
        strands.push(tangent.x, tangent.y, tangent.z, side * radius);
        colors.push(light * 1.2, light, light * (0.71 + 0.24 * light));
      }
      if (i > 0) indices.push(k - 2, k - 1, k, k - 1, k + 1, k);
    });
  }
  grow(detail, ring, branch, tentacle);
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  if (strands.length)
    geometry.setAttribute(
      "strand",
      new THREE.Float32BufferAttribute(strands, 4),
    );
  geometry.computeVertexNormals();
  return geometry;
}

// Thick soft-coral trunks with cauliflower-like clusters of pale polyps.
function softCoral(detail, ring, branch) {
  const sides = [4, 5, 7][detail];
  for (let i = 0; i < (detail === 0 ? 5 : 8); i++) {
    const a = i * 2.4;
    const r = 0.36 * Math.sqrt(i / 7);
    const x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    const h = 0.66 - 0.88 * r + 0.07 * Math.sin(i * 3.7);
    const fork = point(x, h, z);
    branch(
      point(x * 0.24, -0.06, z * 0.24),
      fork,
      0.095,
      0.076,
      0.13,
      0.89,
      sides,
      detail === 0,
    );
    if (!detail) continue;
    for (let j = 0; j < (detail === 1 ? 3 : 5); j++) {
      const t = a + j * 2.4;
      const u = 0.117 * Math.cos(t),
        v = 0.117 * Math.sin(t);
      const end = point(
        x * 1.17 + u,
        h + 0.153 + 0.066 * Math.cos(t * 3),
        z * 1.17 + v,
      );
      branch(
        fork.clone().addScaledVector(up, -0.064),
        end,
        0.057,
        0.043 + 0.007 * Math.sin(t * 1.83),
        0.5,
        1.3,
        sides,
        true,
      );
      if (detail === 2) {
        for (const s of [-1, 1]) {
          branch(
            end,
            end
              .clone()
              .add(
                point(
                  u * s * 0.41,
                  0.057 + 0.018 * s * Math.sin(t),
                  v * s * 0.41,
                ),
              ),
            0.028,
            0.023,
            1.1,
            2,
            5,
            true,
          );
        }
      }
    }
  }
}

// A pleated gorgonian. Fine interlocking branches are baked into its
// curved membrane so the same delicate silhouette survives at every scale.
function fanTexture(siteIndex) {
  const spotted = siteIndex === 18;
  const peach = siteIndex === 0;
  const width = 768,
    height = 512;
  const pixels = new Uint8Array(width * height * 4);
  const random = generator(55);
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

function seaFan(detail, siteIndex) {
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

function staghorn(detail, ring, branch) {
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4;
    const r = 0.17 + 0.36 * Math.sqrt(i / 9);
    const x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    const tip = point(x, 0.68 - 0.72 * r, z);
    const root = point(x * 0.28, -0.035, z * 0.28);
    branch(root, tip, 0.075, 0.036, 0.16, 1, detail + 3);
    if (!detail) continue;
    for (let j = 0; j < (detail === 1 ? 3 : 6); j++) {
      const start = root.clone().lerp(tip, 1 - j * 0.116);
      const offset = point(
        0.115 * Math.cos(a + j * 2.4) + x * 0.23,
        0.19 + 0.047 * Math.sin(a + j * 1.56),
        0.115 * Math.sin(a + j * 2.4) + z * 0.23,
      );
      const end = start.clone().add(offset);
      branch(start, end, 0.042, 0.024, 0.56, 1.56, detail + 2, true);
      if (detail === 2) {
        const fork = start.clone().lerp(end, 0.48);
        offset.applyAxisAngle(up, 1.56).multiplyScalar(0.69);
        branch(
          fork,
          fork.clone().add(offset),
          0.024,
          0.014,
          0.97,
          2.51,
          4,
          true,
        );
      }
    }
  }
}

// Broad, interlocking Acropora at Losin. A dark encrusting foot holds
// long axial branches with short, upward-facing daughter branches. All
// three meshes share the same skeleton, even beyond individual tip range.
function antlers(detail, ring, branch) {
  const n = [7, 12, 24][detail];
  let last;
  for (const [r, y, light] of [
    [0.43, -0.09, 0.15],
    [0.49, 0.1, 0.29],
    [0.27, 0.214, 0.34],
    [0, 0.286, 0.42],
  ]) {
    last = ring(
      n,
      last,
      (a) => {
        const w = r * (1 + 0.12 * Math.cos(5 * a) + 0.065 * Math.sin(9 * a));
        return [
          w * Math.cos(a),
          y + 0.06 * Math.sin(3 * a),
          w * Math.sin(a),
          light,
        ];
      },
      r === 0,
    );
  }
  const random = generator(3846);
  for (let i = 0; i < 13; i++) {
    const a = i * 2.39996 + random() * 0.42;
    const r = 0.12 + 0.552 * Math.sqrt(i / 12);
    const height = 0.794 + random() * 0.18 - r * 0.365;
    const x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    const base = point(0.38 * x, 0.01, 0.38 * z);
    const tip = point(x, height, z);
    const shade = 0.98 + random() * 0.5;
    const width = [0.055, 0.036, 0.03][detail];
    branch(
      base,
      tip,
      width,
      width * 0.49,
      0.18,
      shade,
      [3, 4, 5][detail],
      detail > 0,
    );
    for (let j = 0; j < 5; j++) {
      const turn = a + j * 2.398 + random() * 0.57;
      const len = 0.121 + random() * 0.138;
      const dx = Math.cos(turn) * len * 0.73,
        dz = Math.sin(turn) * len * 0.73;
      const start = base.clone().lerp(tip, 0.84 - 0.112 * j);
      const end = start
        .clone()
        .add(point(dx + 0.095 * x, len * 1.36, dz + 0.095 * z));
      if (j >= [i % 3 === 0 ? 1 : 0, 2, 5][detail]) continue;
      branch(
        start,
        end,
        width * 0.72,
        width * 0.37,
        0.53,
        shade * 1.68,
        detail === 2 ? 4 : 3,
        detail > 0,
      );
      if (detail !== 2) continue;
      for (const s of forkSides) {
        const p = start.clone().lerp(end, s < 0 ? 0.36 : 0.61);
        const q = p
          .clone()
          .add(
            point(
              dz * s * 0.61 + 0.034 * x,
              0.073 + len * 0.29,
              -dx * s * 0.61 + 0.03 * z,
            ),
          );
        branch(p, q, 0.013, 0.007, 0.88, shade * 2.42, 3, true);
      }
    }
  }
}
// Tabular colonies have a broad flat crown. Short upright branchlets
// catch light over a pale, lobed growing margin.
function tableAcropora(detail, ring, branch) {
  const n = [9, 17, 33][detail];
  let last;
  for (const [r, y, light] of [
    [0.14, -0.08, 0.17],
    [0.2, 0.19, 0.33],
    [0.64, 0.324, 1.23],
    [0.617, 0.36, 1.9],
    [0.55, 0.382, 0.9],
    [0.29, 0.408, 0.77],
    [0, 0.423, 0.85],
  ]) {
    last = ring(
      n,
      last,
      (a) => {
        const w = r * (1 + 0.093 * Math.sin(5 * a) + 0.038 * Math.sin(13 * a));
        return [
          w * Math.cos(a),
          y + 0.041 * r * Math.cos(7 * a),
          w * Math.sin(a),
          light,
        ];
      },
      r === 0,
    );
  }
  for (let i = 0; i < [0, 15, 96][detail]; i++) {
    const a = i * 2.4;
    const r = 0.556 * Math.sqrt((i * 0.75488) % 1);
    const base = point(Math.cos(a) * r, 0.364, Math.sin(a) * r);
    const top = point(
      base.x * 1.09,
      0.47 + 0.045 * Math.sin(i * 1.89),
      base.z * 1.09,
    );
    branch(base, top, 0.032, 0.016, 0.51, 1.74, 3, true);
  }
}

// Funnel-shaped sponge rims curl into a dark, hollow interior.
function tubeSponge(detail, ring) {
  const segments = [8, 18, 39][detail];
  for (let i = 0; i < (detail === 0 ? 1 : 2); i++) {
    const radius = i === 0 ? 0.322 : 0.123;
    const a = i * 2.4,
      r = i === 0 ? 0 : 0.418;
    const height = i === 0 ? 0.645 : 0.238;
    let last;
    function level(h, w, shade) {
      last = ring(
        segments,
        last,
        (t) => {
          const width =
            radius *
            w *
            (1 +
              0.085 * Math.cos(3 * t + h * 2) +
              0.069 * Math.sin(t * 13 + h));
          const drift = r * (0.58 + 0.57 * h);
          const y =
            h * height +
            Math.max(0, h) *
              radius *
              (0.129 * Math.sin(i + t * 3) + 0.054 * Math.sin(t * 9));
          return [
            drift * Math.cos(a) + width * Math.cos(t),
            y,
            drift * Math.sin(a) + width * Math.sin(t),
            shade * (1 + 0.35 * Math.cos(t * 13 + h)),
          ];
        },
        w === 0,
      );
    }
    level(-0.12, 0.85, 0.23);
    if (detail === 2) level(0.19, 1.19, 0.51);
    if (detail) level(0.52, 1.22, 0.71);
    if (detail === 2) level(0.84, 1.03, 0.89);
    level(1, 0.88, 1.2);
    if (detail) level(0.986, 0.65, 1.34);
    level(0.79, detail ? 0.6 : 0, 0.115);
    if (detail) level(0.4, 0, 0.02);
  }
}

// Whorls of thin, ruffled, overlapping plates with pale growing edges.
function plateCoral(detail, ring) {
  const segments = [8, 15, 34][detail];
  for (let i = 0; i < (detail ? 7 : 3); i++) {
    const a = i * 2.4,
      radius = i === 0 ? 0.423 : 0.3 + 0.063 * Math.cos(i * 4);
    const drift = i === 0 ? 0 : 0.297;
    const height = 0.32 - 0.035 * i;
    let last;
    function layer(r, h, shade) {
      last = ring(
        segments,
        last,
        (t) => {
          const width =
            r *
            radius *
            (1 + 0.11 * Math.sin(t * 5 + a) + 0.056 * Math.cos(t * 8));
          const y =
            h +
            r *
              (0.046 * Math.sin(t * 4 + a * 2) +
                0.023 * Math.cos(t * 7) +
                0.063 * Math.cos(t - a));
          return [
            Math.cos(a) * drift + width * Math.cos(t),
            y,
            Math.sin(a) * drift + width * Math.sin(t),
            shade * (0.93 + 0.07 * Math.cos(t * 11)),
          ];
        },
        r === 0,
      );
    }
    layer(0.16, -0.09, 0.16);
    layer(1, height + 0.089, 1.84);
    if (detail) layer(0.915, height + 0.067, 1);
    if (detail === 2) layer(0.65, height + 0.021, 0.69);
    layer(0, height, 0.39);
  }
}

// The dense layer of short tentacles under the long moving ones. Bake the
// minute occlusion and ivory tips into two channels of a seamless texture
// so the whole summit remains textured far beyond the individual strands.
function carpetTexture() {
  const n = 512,
    data = new Uint8Array(n * n * 4);
  const random = generator(713);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = 12 + random() * 16;
  }
  function dab(x, y, radius, shade, ivory) {
    for (let j = Math.floor(y - radius); j <= y + radius; j++)
      for (let i = Math.floor(x - radius); i <= x + radius; i++) {
        const d = ((i - x) ** 2 + (j - y) ** 2) / (radius * radius);
        if (d >= 1) continue;
        const k = 4 * ((j & (n - 1)) * n + (i & (n - 1)));
        data[k] = shade * (1 - 0.63 * d);
        data[k + 1] = ivory * (1 - d);
      }
  }
  for (let i = 0; i < 6500; i++) {
    const x = random() * n,
      y = random() * n;
    const radius = 1.1 + random() * 1.25;
    const angle =
      Math.sin((TAU * y) / n) * 1.27 +
      Math.sin((TAU * x * 3) / n) * 0.83 +
      random() * 1.15;
    const bend = random() * 1.6 - 0.8;
    const length = 10 + random() * 18;
    const brightness = 62 + random() * 99;
    const tip = 100 + random() * 150;
    for (let j = 0; j <= 16; j++) {
      const t = j / 16,
        a = angle + bend * Math.sin(t * 3.1);
      const u = x + Math.cos(a) * t * length,
        v = y + Math.sin(a) * t * length;
      if (j === 16) dab(u, v, radius * 1.12, 224, tip);
      else dab(u, v, radius, brightness * (0.42 + t * 0.58), 0);
    }
  }
  const map = new THREE.DataTexture(data, n, n);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
}

function anemone(detail, ring, branch, tentacle) {
  const sides = [8, 14, 26][detail];
  // The scalloped oral disc folds over the body, with a slight central dip.
  const fold = (a) => 0.062 * Math.cos(a * 3 + 0.7) + 0.023 * Math.sin(a * 5);
  const radius = (a) =>
    0.456 + 0.051 * Math.sin(3 * a) + 0.026 * Math.sin(5 * a);
  const surface = (a, r) => 0.163 + 0.086 * Math.sin(3.2 * r) + fold(a) * r;
  let last = ring(sides, undefined, (a) => [
    Math.cos(a) * 0.27,
    -0.24,
    Math.sin(a) * 0.27,
    0.11,
  ]);
  function layer(r, h, light) {
    last = ring(sides, last, (a) => [
      Math.cos(a) * radius(a) * r,
      surface(a, r) + h,
      Math.sin(a) * radius(a) * r,
      light,
    ]);
  }
  layer(1, -0.055, 0.44);
  if (detail) layer(0.98, 0.004, 0.83);
  layer(0.71, 0, 1.09);
  if (detail === 2) layer(0.39, 0, 0.97);
  ring(sides, last, () => [0, 0.163, 0, 0.36], true);
  const random = generator(4300);
  // Golden-angle spacing keeps tips dense without visible rings. Lower
  // levels reuse the same first strands to avoid popping during a transition.
  const count = [9, 53, 326][detail],
    steps = [2, 3, 9][detail];
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996 + 0.19 * random();
    const r = Math.sqrt(
      0.023 + 0.951 * ((i * 0.754877666 + random() * 0.083) % 1),
    );
    const x = radius(a) * r * Math.cos(a),
      z = radius(a) * r * Math.sin(a);
    const h = 0.126 + 0.128 * random() - 0.046 * r;
    const w = [0.014, 0.0094, 0.0063][detail] * (0.75 + 0.65 * random());
    const curl = random() * TAU,
      bulb = 0.5 + 0.5 * Math.sin(curl * 5.3),
      shade = 0.57 + random() * 0.54;
    const path = [];
    for (let j = 0; j <= steps + 1; j++) {
      const tip = j > steps;
      const t = Math.min(j / steps, 1);
      const bend = 0.036 * t * Math.sin(t * 4.86 + curl);
      const spread = 1 + 0.214 * t;
      const px =
        x * spread + Math.cos(curl) * bend + 0.028 * Math.sin(t * Math.PI);
      const pz =
        z * spread + Math.sin(curl) * bend + 0.029 * t * Math.cos(4 * t + curl);
      const y =
        surface(a, r) - 0.037 + h * t + (tip ? w * (1.16 + bulb * 0.48) : 0);
      const swell = bulb * THREE.MathUtils.smoothstep(t, 0.73, 0.995);
      path.push({
        p: point(px, y, pz),
        t: tip ? 1 : 0.955 * t,
        radius:
          w * (tip ? 0.32 : 1.22 - 0.48 * Math.sin(t * 2.85) + 0.58 * swell),
        light: shade * (0.29 + 0.87 * t + 0.49 * t * t),
      });
    }
    tentacle(path, curl);
  }
}

// Sea whips spiral out of a slender stalk. Every branch follows a separate
// arc so nearby whips do not all read as a single spiralling column.
function seaWhip(detail, ring, branch) {
  for (let i = 0; i < [2, 3, 4][detail]; i++) {
    const sections = [7, 13, 24][detail];
    let start = point(0, -0.095, 0);
    for (let j = 1; j <= sections; j++) {
      const t = j / sections;
      const azimuth = t * (11.6 + i * 1.46) + i * 3.1;
      const radius = t * (0.063 + 0.019 * i);
      const end = point(
        radius * Math.cos(azimuth) + t * 0.316 * Math.sin(i * 2.41),
        t * (1.24 - 0.153 * i) - 0.045,
        radius * Math.sin(azimuth) + t * 0.284 * Math.cos(i * 2.41),
      );
      branch(
        start,
        end,
        0.017 - 0.006 * t,
        0.016 - 0.006 * t,
        0.43 + 1.22 * t,
        0.58 + 1.46 * t,
        detail ? 4 : 3,
        j === sections,
      );
      start = end;
    }
  }
}

function boulderCoral(detail, ring) {
  const n = [9, 19, 39][detail];
  const steps = [4, 7, 13][detail];
  let last;
  for (let j = 0; j <= steps; j++) {
    const beta = (j / steps) * 1.92 - 0.35;
    last = ring(
      n,
      last,
      (a) => {
        const r =
          (0.48 +
            0.042 * Math.sin(a * 5 + beta * 2) +
            0.03 * Math.cos(11 * a - beta * 4)) *
          Math.cos(beta);
        const h =
          0.106 + 0.474 * Math.sin(beta) + 0.07 * r * Math.sin(7 * a - beta);
        return [
          r * Math.cos(a),
          h,
          r * Math.sin(a),
          0.59 + 0.7 * Math.sin(beta) + 0.12 * Math.cos(11 * a + beta * 3),
        ];
      },
      j === steps,
    );
  }
}

// Folded leaves grow from a common base. Their cross-sections flatten
// toward each crest, leaving open channels between the curled margins.
function scrolls(detail, ring) {
  const n = [6, 12, 27][detail];
  for (let i = 0; i < [5, 9, 9][detail]; i++) {
    const a = i * 2.4,
      s = Math.sin(a),
      c = Math.cos(a),
      r = 0.39 * Math.sqrt(i / 8);
    const h = 0.54 - 0.58 * r + 0.078 * Math.sin(i * 3.74);
    let last;
    const layer = (t, w, shade) => {
      last = ring(n, last, (v) => {
        const leaf = 0.24 * Math.cos(v) * (0.43 + 0.6 * t);
        const fold =
          (0.075 * Math.sin(v) + 0.02 * Math.cos(5 * v + 3 * t + i)) * w;
        const radial = r * (0.44 + 0.69 * t) + fold + 0.79 * leaf * leaf;
        const scallop =
          0.06 * Math.sin(4 * v + i) + 0.017 * Math.cos(9 * v - 2 * i);
        return [
          c * radial - s * leaf,
          (h + scallop) * t - 0.036,
          s * radial + c * leaf,
          shade * (0.95 + 0.14 * Math.cos(6 * v)),
        ];
      });
    };
    layer(0, 0.38, 0.18);
    if (detail) layer(0.64, 0.84, 0.58);
    if (detail === 2) layer(0.94, 0.99, 0.94);
    layer(1, 1, 1.92);
    layer(detail ? 0.94 : 0.37, 0.72, detail ? 0.91 : 0.42);
    if (detail) layer(0.38, 0.26, 0.26);
  }
}

// Rounded fingers and short side buds on a thick fused foot.
function fingers(detail, ring, branch) {
  for (let i = 0; i < [7, 13, 13][detail]; i++) {
    const a = i * 2.4,
      r = 0.395 * Math.sqrt(((i * 5) % 13) / 12),
      c = Math.cos(a),
      s = Math.sin(a);
    const foot = point(c * r * 0.64, -0.073, s * r * 0.64);
    const tip = point(
      c * r,
      0.62 - 0.73 * r + 0.061 * Math.sin(i * 8.8),
      s * r,
    );
    branch(foot, tip, 0.134, 0.051, 0.2, 1.46, [3, 5, 8][detail], true);
    if (!detail) continue;
    for (const sign of forkSides) {
      const bud = foot.clone().lerp(tip, 0.51 + 0.13 * sign);
      const fork = bud
        .clone()
        .add(
          point(
            0.09 * sign * s + 0.043 * c,
            0.16,
            -0.09 * sign * c + 0.043 * s,
          ),
        );
      branch(bud, fork, 0.068, 0.038, 0.54, 1.55, detail === 1 ? 3 : 6, true);
    }
  }
}

// Massive, coalescing lobes shelter deep, shaded valleys.
function lobes(detail, ring) {
  const n = [6, 10, 19][detail],
    steps = [3, 5, 10][detail];
  for (let i = 0; i < [4, 6, 6][detail]; i++) {
    const a = i * 2.4,
      r = i === 0 ? 0 : 0.24 + 0.037 * Math.sin(14 * i);
    const radius = i === 0 ? 0.309 : 0.227 + 0.04 * Math.cos(i * 3.81);
    let last;
    for (let j = 0; j <= steps; j++) {
      const b = (j / steps) * 1.84 - 0.27,
        h = Math.sin(b);
      last = ring(
        n,
        last,
        (t) => {
          const w = radius * Math.cos(b) * (1 + 0.083 * Math.cos(5 * t + i));
          const offset = r * (0.92 + 0.29 * h);
          return [
            offset * Math.cos(a) + w * Math.cos(t),
            0.038 +
              h * (0.59 - r * 0.59 + 0.063 * Math.sin(6.91 * i)) +
              w * 0.14 * Math.sin(4 * t - i),
            offset * Math.sin(a) + w * Math.sin(t),
            0.43 + 0.83 * h + 0.11 * Math.cos(5 * t - i),
          ];
        },
        j === steps,
      );
    }
  }
}

// A soft leather cap with a curled, wavy lip and a narrowed stalk.
function leather(detail, ring, branch) {
  const n = [8, 21, 43][detail];
  let last;
  function cap(a, r) {
    const edge =
      0.4 * r * (1 + 0.12 * Math.cos(4 * a) + 0.076 * Math.sin(7 * a));
    const y =
      0.41 +
      r * r * (0.095 + 0.084 * Math.sin(5 * a) + 0.051 * Math.cos(8 * a));
    return point(edge * Math.cos(a), y, edge * Math.sin(a));
  }
  function level(r, h, light) {
    last = ring(
      n,
      last,
      (a) => {
        const p = cap(a, r);
        return [p.x, p.y + h, p.z, light];
      },
      r === 0,
    );
  }
  level(0.37, -0.492, 0.23);
  level(0.26, -0.171, 0.59);
  level(0.93, -0.057, 0.68);
  level(1, 0, 1.13);
  if (detail) level(0.88, 0.023, 1.27);
  level(0, 0.014, 1);
  if (detail !== 2) return;
  for (let i = 0; i < 116; i++) {
    const a = i * 2.4,
      r = 0.93 * Math.sqrt(i / 116),
      p = cap(a, r);
    const tip = p
      .clone()
      .add(
        point(
          0.014 * Math.cos(a),
          0.064 + 0.015 * Math.sin(i),
          0.013 * Math.sin(a),
        ),
      );
    branch(p, tip, 0.006, 0.01, 0.64, 1.64, 3, true);
  }
}

// Long spines form an uneven star above a dark central body.
function urchin(detail, ring, branch) {
  const sides = [6, 8, 12][detail];
  const base = ring(sides, undefined, (a) => [
    0.077 * Math.cos(a),
    -0.043,
    0.077 * Math.sin(a),
    0.41,
  ]);
  const shell = ring(sides, base, (a) => [
    0.088 * Math.cos(a),
    0.073,
    0.088 * Math.sin(a),
    0.95,
  ]);
  ring(sides, shell, () => [0, 0.1, 0, 1.3], true);
  const random = generator(382);
  for (let i = 0; i < [0, 22, 84][detail]; i++) {
    const a = i * 2.4;
    const y = random(),
      r = Math.sqrt(1 - y * y);
    const direction = point(r * Math.cos(a), y, r * Math.sin(a));
    const root = point(0, 0.046, 0);
    branch(
      root,
      root.clone().addScaledVector(direction, 0.14 + 0.166 * random()),
      0.007,
      0.0007,
      0.36,
      1.9,
    );
  }
}

// Four tileable, independently filtered channels in one linear texture.
// R: cupped corallites with radial septa. G: joined honeycomb walls.
// B: meandering folds. A: finely pitted tissue. Bake once per session.
let reliefPixels;
function bakeRelief(size) {
  const pixels = new Uint8Array(size * size * 4);
  const random = generator(75),
    cells = 12;
  const center = Array.from({ length: cells * cells }, () => [
    0.19 + 0.62 * random(),
    0.19 + 0.62 * random(),
    0.8 + 0.42 * random(),
  ]);
  const byte = (x) => Math.max(0, Math.min(255, Math.round(x * 255)));
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const u = (i * TAU) / size,
        v = (j * TAU) / size;
      const x = (i * cells) / size + 0.097 * Math.cos(5 * v),
        y = (j * cells) / size + 0.14 * Math.sin(4 * u);
      let nearest = 9,
        second = 9,
        theta = 0,
        scale = 1;
      for (let b = Math.floor(y) - 1; b <= Math.floor(y) + 1; b++)
        for (let a = Math.floor(x) - 1; a <= Math.floor(x) + 1; a++) {
          const c =
            center[((b + cells) % cells) * cells + ((a + cells) % cells)];
          const dx = x - a - c[0],
            dy = y - b - c[1],
            d = dx * dx + dy * dy;
          if (d < nearest) {
            second = nearest;
            nearest = d;
            theta = Math.atan2(dy, dx);
            scale = c[2];
          } else if (d < second) second = d;
        }
      const radius = Math.sqrt(nearest),
        t = radius / scale;
      const polyp = Math.exp(-((t - 0.26) ** 2) * 52);
      const ridge = Math.exp(-12 * (Math.sqrt(second) - radius));
      const grooves = Math.cos(
        9 * u +
          4 * v +
          3.7 * Math.cos(3 * v - 2 * u) +
          1.7 * Math.sin(4 * u + 3 * v) +
          0.7 * Math.cos(7 * v),
      );
      const p = (i + j * size) * 4;
      pixels[p] = byte(
        0.52 +
          polyp * (0.34 + 0.115 * Math.cos(12 * theta)) -
          0.38 * Math.exp(-112 * t * t),
      );
      pixels[p + 1] = byte(
        0.29 +
          0.35 * radius +
          0.46 * ridge +
          0.13 * polyp * Math.cos(14 * theta),
      );
      pixels[p + 2] = byte(
        0.48 + 0.35 * grooves + 0.048 * Math.sin(5 * grooves + 6 * u),
      );
      pixels[p + 3] = byte(
        0.5 +
          0.27 * (random() - 0.5) -
          0.46 * Math.exp(-58 * nearest) +
          0.21 * polyp,
      );
    }
  return pixels;
}

function polypTexture() {
  const size = 256;
  reliefPixels ??= bakeRelief(size);
  const texture = new THREE.DataTexture(reliefPixels, size, size);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

// A site's dominant colonies, their natural colour range and size in metres.
const species = [
  [softCoral, [0xbf6a77, 0xd08165, 0xcc946e, 0xc98298], 0.91],
  [seaFan, [0xcb9652, 0xbb6549, 0xd8ad68, 0xba5754], 1.12],
  [staghorn, [0xb79e79, 0x98a696, 0xc9ac83, 0xbb9f9c], 1.05],
  [tubeSponge, [0xac6d4f, 0x995145, 0xad824b, 0x964950], 0.75],
  [plateCoral, [0xac7853, 0x89a16c, 0xceb480, 0xb68462], 1.19],
  [
    anemone,
    [0x8b775d, 0x8f916d, 0xc3a16d, 0x9d926f, 0x7d7853, 0x998367, 0x887354],
    0.94,
  ],
  [urchin, [0x181223, 0x211932], 1],
  [seaWhip, [0xedaa45, 0xd88645, 0xd4be84, 0xf6cd76], 1.1],
  [boulderCoral, [0xcbaa66, 0xa0a864, 0xc2b995, 0x8ba66b], 1.23],
];

export {
  TAU,
  up,
  point,
  colonyMesh,
  softCoral,
  fanTexture,
  seaFan,
  staghorn,
  antlers,
  tableAcropora,
  tubeSponge,
  plateCoral,
  carpetTexture,
  anemone,
  seaWhip,
  boulderCoral,
  lobes,
  fingers,
  scrolls,
  leather,
  urchin,
  polypTexture,
  species,
};
