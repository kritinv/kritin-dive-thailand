import * as T from "three";
import { ridgeHeight } from "./bedrock.js";
import { nearReef } from "./near-reef.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

export function generator(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    return (seed >>> 0) / 4294967296;
  };
}

// Weld the sphere before displacing it. The triplanar stone material needs
// no UV seams, so neighbouring faces can share a continuous worn edge.
function granite(detail, form, noise) {
  const raw = new T.IcosahedronGeometry(1, detail);
  raw.deleteAttribute("normal");
  raw.deleteAttribute("uv");
  const rock = mergeVertices(raw);
  raw.dispose();
  const pos = rock.attributes.position;
  const positions = [],
    colors = [];
  const directions = [],
    focus = [];
  const macro = detail > 5;
  const { smoothstep } = T.MathUtils;
  // A rounded cobble, a split slab and a block with two cleaved faces.
  // Keep the broad cuts in the same places at all mesh resolutions.
  const power = [2.14, 2.63, 2.39][form];
  const offset = 11.35 * form;
  function sculpt(x, y, z) {
    const i = positions.length / 3;
    const grain = noise(x * 1.94 + z + offset, y * 2.31 - z);
    const chips = noise(z * 5.11 - y, x * 4.82 + y + offset);
    const shape =
      (Math.abs(x) ** power + Math.abs(y) ** power + Math.abs(z) ** power) **
      (-1 / power);
    const face =
      form === 0
        ? 0.88 * x + 0.34 * y - 0.33 * z
        : form === 1
          ? y + 0.16 * x
          : 0.76 * z - 0.59 * x + 0.27 * y;
    const bevel = form === 2 ? 0.83 * y + 0.57 * x : -z + 0.24 * y;
    const radius = Math.min(
      shape + 0.128 * grain,
      (form === 1 ? 0.79 : 0.89) / Math.max(0.4, face),
      0.94 / Math.max(0.4, bevel),
    );
    // Localised fracture along an oblique seam, with a chipped lip.
    const seam = Math.abs(
      x +
        0.36 * z +
        (0.34 - form * 0.24) * y +
        0.07 * chips +
        form * 0.24 -
        0.26,
    );
    const exposed = smoothstep(y - 0.48 * z, -0.27, 0.66);
    const cut = (1 - smoothstep(seam, 0.008, 0.17)) * exposed;
    // A second bedding plane terminates against the first cut. The
    // chipped lip faces the intact side and shades the recess below it.
    const breakLine =
      y + (0.41 - 0.31 * form) * x - 0.35 * z + 0.06 * chips + 0.14 * grain;
    const line = breakLine + 0.16 * form - 0.22;
    const gap = Math.abs(line);
    const visible = smoothstep(x - 0.31 * z + 0.23 * chips, -0.6, 0.5);
    const fracture = visible * (1 - smoothstep(gap, 0.01, 0.135));
    const lip = visible * (1 - smoothstep(Math.abs(gap - 0.147), 0, 0.08));
    let r =
      radius +
      0.036 * chips -
      cut * (form === 1 ? 0.144 : 0.083) -
      0.093 * fracture +
      0.022 * lip;
    let shadow = Math.max(cut, fracture);
    let rim = lip;
    if (macro) {
      // Keep a long joint down the back as well as the crown. Its
      // broken run depends on the stone family and the site's noise.
      const pits = noise(9.7 * x + 2.3 * y, 8.5 * z - 4.1 * y + offset);
      const cavity = smoothstep(-pits, 0.26, 0.84);
      const fork = Math.abs(
        z +
          (0.58 - 0.41 * form) * y -
          0.23 * x +
          0.17 * grain +
          0.068 * chips -
          0.31 +
          0.27 * form,
      );
      const reach = smoothstep(-x + 0.41 * y + 0.3 * grain, -0.34, 0.47);
      const fissure = Math.min(
        exposed > 0.14 ? seam : 1,
        visible > 0.14 ? gap : 1,
        reach > 0.14 ? fork : 1,
      );
      directions.push(x, y, z);
      focus.push(Math.min(fissure, 0.41 * (1 - cavity)));

      // A rounded shoulder gives way to a narrow, shaded slot. Cut
      // inwards below the step, leaving the upper edge standing proud.
      const pinch = 0.056 + 0.013 * pits + 0.012 * chips;
      const cleft = Math.max(
        exposed * (1 - smoothstep(seam, 0.008, pinch)),
        visible * (1 - smoothstep(gap, 0.009, pinch)),
        reach * (1 - smoothstep(fork, 0.004, 1.13 * pinch)),
      );
      const overhang =
        visible *
        smoothstep(line, 0.006, 0.054) *
        (1 - smoothstep(line, 0.066, 0.133));
      const undercut =
        visible *
        smoothstep(line, -0.146, -0.06) *
        (1 - smoothstep(line, -0.03, 0.018));
      const spur = reach * (1 - smoothstep(fork, 0.012, 0.14));
      r +=
        0.011 * pits -
        0.036 * cavity -
        0.046 * spur -
        0.083 * cleft +
        0.031 * overhang -
        0.063 * undercut;
      rim += overhang;
      shadow = Math.max(
        shadow,
        0.65 * cavity,
        0.72 * spur,
        1.46 * cleft,
        1.22 * undercut,
      );
    }
    positions.push(x * r, y * r, z * r);
    const light =
      (1 + 0.1 * chips + 0.16 * rim - 0.55 * shadow) *
      (0.64 + 0.36 * smoothstep(y, -0.24, 0.38));
    colors.push(light * (1 + 0.06 * grain), light, light * (1 - 0.09 * grain));
    return i;
  }

  // Split an edge once for both adjacent triangles, including where the
  // refined band terminates. New samples lie on the undisturbed unit
  // sphere so their positions can reach the actual bottom of a fissure.
  function refine(indices, width) {
    const vertices = focus.length;
    const cache = new Map();
    const result = [];
    function split(a, b) {
      if (Math.min(focus[a], focus[b]) > width) return -1;
      const key = Math.min(a, b) * vertices + Math.max(a, b);
      const known = cache.get(key);
      if (known !== undefined) return known;
      const x = directions[3 * a] + directions[3 * b];
      const y = directions[3 * a + 1] + directions[3 * b + 1];
      const z = directions[3 * a + 2] + directions[3 * b + 2];
      const inv = 1 / Math.sqrt(x * x + y * y + z * z);
      const mid = sculpt(x * inv, y * inv, z * inv);
      cache.set(key, mid);
      return mid;
    }
    function pair(a, b, c, ab, bc) {
      result.push(a, ab, c, ab, b, bc, ab, bc, c);
    }
    for (let j = 0; j < indices.length; j += 3) {
      const a = indices[j],
        b = indices[j + 1],
        c = indices[j + 2];
      const ab = split(a, b),
        bc = split(b, c),
        ca = split(c, a);
      // Marking one vertex splits both incident edges, so the only
      // possibilities are zero, two, or all three edges.
      if (ab < 0 && bc < 0) result.push(a, b, c);
      else if (ca < 0) pair(a, b, c, ab, bc);
      else if (ab < 0) pair(b, c, a, bc, ca);
      else if (bc < 0) pair(c, a, b, ca, ab);
      else result.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
    }
    return result;
  }
  for (let i = 0; i < pos.count; i++)
    sculpt(pos.getX(i), pos.getY(i), pos.getZ(i));
  if (macro) rock.setIndex(refine(refine(rock.index.array, 0.088), 0.024));
  rock.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  rock.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  rock.computeVertexNormals();
  rock.computeBoundingSphere();
  return rock;
}

// Keep both silhouettes in a short overlap. The shader splits coverage
// between them as the camera moves, without streaming per-frame opacities.
function stoneBatches(scene, material, items, form, noise) {
  for (const item of items) {
    const macro = 0.9 + 2.9 * item.radius;
    item.macroBand = { start: (macro - 0.28) ** 2, end: (macro + 0.36) ** 2 };
    item.nearBand = {
      start: (item.close - 0.5) ** 2,
      end: (item.close + 0.75) ** 2,
    };
    item.band = null;
  }
  const meshes = [1, 5, 10].map((detail) => {
    const mesh = new T.InstancedMesh(
      granite(detail, form, noise),
      material,
      items.length,
    );
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.geometry.setAttribute(
      "stoneBand",
      new T.InstancedBufferAttribute(
        new Float32Array(items.length * 2),
        2,
      ).setUsage(T.DynamicDrawUsage),
    );
    mesh.count = 0;
    scene.add(mesh);
    return mesh;
  });
  function append(item, level, side) {
    const mesh = meshes[level];
    const i = mesh.count++;
    mesh.setMatrixAt(i, item.matrix);
    mesh.setColorAt(i, item.color);
    const band = item.band;
    mesh.geometry.attributes.stoneBand.setXY(
      i,
      band ? side * band.start : 0,
      band ? band.end : 0,
    );
  }
  function fill() {
    for (const mesh of meshes) mesh.count = 0;
    for (const item of items) {
      if (item.level < 0) continue;
      append(item, item.level, 1);
      if (item.band) append(item, item.level - 1, -1);
    }
    for (const mesh of meshes) {
      mesh.visible = mesh.count > 0;
      if (!mesh.visible) continue;
      mesh.boundingSphere = null;
      for (const attr of [
        mesh.instanceMatrix,
        mesh.instanceColor,
        mesh.geometry.attributes.stoneBand,
      ]) {
        attr.clearUpdateRanges();
        attr.addUpdateRange(0, mesh.count * attr.itemSize);
        attr.needsUpdate = true;
      }
    }
  }
  // Macro life checks every stone's footprint before the first camera pass.
  fill();
  return (eye, range) => {
    let changed = false;
    for (const item of items) {
      const d2 = eye.distanceToSquared(item.position);
      const limit = range + item.radius;
      let level = 0;
      let band = null;
      if (d2 < item.macroBand.end) {
        level = 2;
        if (d2 > item.macroBand.start) band = item.macroBand;
      } else if (d2 < item.nearBand.end) {
        level = 1;
        if (d2 > item.nearBand.start) band = item.nearBand;
      } else if (
        d2 >= limit * limit &&
        !(eye.y > 0 && item.position.y + item.radius > -0.5)
      ) {
        level = -1;
      }
      if (level !== item.level || band !== item.band) {
        changed = true;
        item.level = level;
        item.band = band;
      }
    }
    if (changed) fill();
  };
}

export function createFloor(site) {
  const frame = site.terrainFrame;
  const random = generator(789 + (frame?.seed ?? site.index));
  const table = Float32Array.from({ length: 65536 }, () => random() * 2 - 1);
  function noise(x, z) {
    let a = Math.floor(x),
      b = Math.floor(z),
      u = x - a,
      v = z - b;
    u = u * u * (3 - 2 * u);
    v = v * v * (3 - 2 * v);
    const i = (a + b * 251) & 65535;
    return (
      ((1 - u) * table[i] + u * table[(i + 1) & 65535]) * (1 - v) +
      ((1 - u) * table[(i + 251) & 65535] + u * table[(i + 252) & 65535]) * v
    );
  }
  // Extend the sandy apron astern of Hardeep without spreading animals away from the hull.
  const bound = site.radius + (site.index === 40 ? 85 : 25),
    n = Math.ceil(bound * 4),
    stride = n + 1,
    step = (2 * bound) / n;
  const ship =
    site.index === 40
      ? [20, 40]
      : [
          [15, 45],
          [10, 53],
          [6, 27],
        ][site.index - 9];
  const underShip = (x, z) =>
    ship && Math.abs(x) < ship[0] && Math.abs(z) < ship[1];
  const heights = new Float32Array(stride ** 2);
  const weights = new Float32Array(stride ** 2);
  const clamp = (t) => Math.max(0, Math.min(1, t));
  // Gently feather the new folds into chart soundings and attachment
  // points. The two Losin sectors share one physical chart.
  const protectedBed = new Float32Array(heights.length);
  function keepDepth([x, , z]) {
    const col = Math.round((x + bound) / step);
    const row = Math.round((z + bound) / step);
    const range = Math.ceil(2.8 / step);
    for (let j = Math.max(0, row - range); j <= Math.min(n, row + range); j++) {
      for (
        let i = Math.max(0, col - range);
        i <= Math.min(n, col + range);
        i++
      ) {
        const distance = Math.hypot(i * step - bound - x, j * step - bound - z);
        const weight = 1 - T.MathUtils.smoothstep(distance, 0.8, 2.8);
        const k = j * stride + i;
        protectedBed[k] = Math.max(protectedBed[k], weight);
      }
    }
  }
  for (const [x, z] of site.reefs) keepDepth([x, 0, z]);
  if ((frame?.seed ?? site.index) !== 38) {
    if (site.spawn) keepDepth(site.spawn);
    for (const [, x, d, z] of site.points ?? []) keepDepth([x, d, z]);
  }
  for (const anchor of site.hookPoints ?? []) keepDepth(anchor);
  for (let j = 0, k = 0; j <= n; j++) {
    const z = j * step - bound;
    for (let i = 0; i <= n; i++, k++) {
      const x = i * step - bound;
      let depth =
        site.index === 6
          ? 30.8 +
            9 * clamp((Math.hypot(x, z * 0.59) - 22) / 86) +
            1.2 * noise(x * 0.027, z * 0.031)
          : site.index === 8
            ? 15 + 13 * clamp((z + 45) / 118)
            : site.index === 7
              ? 31 + 8 * clamp(-z / 53)
              : (site.bedDepth?.(x, z) ?? site.maxDepth - 0.7);
      // At Chumphon the deeper sand lies beyond the northern outliers.
      // Leave both the north pinnacle and the southwest saddle intact.
      if (site.index === 6 && z < -62) {
        const apron = T.MathUtils.smoothstep(-z, 62, 103);
        const basin = site.maxDepth + 0.5 * noise(x * 0.03, z * 0.04);
        depth += apron * (basin - depth);
      }
      // Reuse the same rock, sand and crevice field in overlapping charts.
      const east = x + (frame?.east ?? 0);
      const south = z + (frame?.south ?? 0);
      const seabed =
        -depth +
        0.45 * noise(east * 0.17, south * 0.17) +
        0.18 * noise(east, south);
      if (underShip(x, z)) {
        heights[k] = -site.maxDepth;
        continue;
      }
      const warpX = noise(east * 0.14, south * 0.12) * 1.4,
        warpZ = noise(south * 0.17, east * 0.13) * 1.3;
      let highest = seabed;
      for (const [a, b, rx, rz, d, p = 3] of site.reefs) {
        if (Math.abs(a - x) > rx + 2 || Math.abs(b - z) > rz + 2) continue;
        const fixed = site.index === 7 && a === 0 && b === 0;
        // Keep Sail Rock's shaft separate from the rising pinnacle. A
        // small break in the waterline interrupts the perfectly oval rim.
        const beach = fixed
          ? (0.18 * noise(x * 0.62, z * 0.62) + 0.29 * warpX) *
            T.MathUtils.smoothstep(x, -12, -9)
          : 0;
        const q =
          ((x - a + (fixed ? beach : warpX)) / rx) ** 2 +
          ((z - b + (fixed ? 0.6 * beach : warpZ)) / rz) ** 2;
        if (q < 1)
          highest = Math.max(highest, -d + (seabed + d) * q ** (p * 0.5));
      }
      if (site.index === 4 && z < -14 && z > -42 && Math.abs(x) < 26) {
        // A cut in the north shelf at Hin Daeng. One main slot with a
        // shorter parallel groove suits both published descriptions.
        const n = -z;
        const edge =
          T.MathUtils.smoothstep(n, 14, 21) *
          (1 - T.MathUtils.smoothstep(n, 32, 42)) *
          (1 - T.MathUtils.smoothstep(Math.abs(x), 12, 26));
        const slope = 13.5 + noise(0.26 * x, 0.21 * z);
        const u =
          x + 1.25 * Math.sin(0.39 * n) + 0.8 * noise(x * 0.21, z * 0.23);
        const cut =
          7.1 * (1 - T.MathUtils.smoothstep(Math.abs(u + 3), 1.05, 4.5)) +
          5.7 *
            (1 - T.MathUtils.smoothstep(Math.abs(u - 8), 0.72, 3.9)) *
            T.MathUtils.smoothstep(n, 20, 25);
        highest = T.MathUtils.lerp(highest, -slope - cut, edge);
      }
      const uncut = highest;
      if (site.passage) highest = site.passage(x, z, highest);
      let strength = clamp((highest - seabed) * 0.45);
      // Tachai's two domes are connected by sand. Preserve the saddle
      // height but thin out the exposed rock and its attached reef.
      if (site.index === 2) {
        const saddle = Math.hypot((x - 1) / 11, (z + 4) / 7);
        if (saddle < 1.4)
          strength *= T.MathUtils.smoothstep(
            saddle + 0.08 * noise(x * 0.45, z * 0.41),
            0.76,
            1.17,
          );
      }
      weights[k] = strength;
      // Cut ridges into the seabed before anchoring animals and compiling
      // chart heights. Keep sand, charted passages and the waterline intact.
      const wave = noise(east * 0.36, south * 0.39);
      const exposure =
        uncut === highest
          ? T.MathUtils.smoothstep(strength, 0.48, 0.96) *
            T.MathUtils.smoothstep(-highest, 1.75, 4.6) *
            (1 - protectedBed[k])
          : 0;
      // Keep the sandy south channel at Elephant Head level.
      const guard =
        site.index === 3 && z > 0
          ? 1 -
            (1 - T.MathUtils.smoothstep(Math.abs(x), 3.2, 7)) *
              T.MathUtils.smoothstep(z, 0, 7) *
              (1 - T.MathUtils.smoothstep(z, 26, 36))
          : 1;
      const ridge =
        exposure &&
        ridgeHeight(east, highest, south, frame?.seed ?? site.index, wave);
      heights[k] =
        highest +
        strength *
          ((0.83 - 0.18 * exposure * guard) * wave +
            0.36 * noise(east * 0.78, south * 0.88) +
            0.17 * noise(east * 1.62, south * 1.7)) +
        exposure * ridge * guard;
    }
  }
  // Match the renderer's two planar triangles in each cell including steep edges.
  function sample(values, x, z) {
    const a = clamp((x + bound) / (2 * bound)) * n,
      b = clamp((z + bound) / (2 * bound)) * n;
    const i = Math.min(n - 1, Math.floor(a)),
      j = Math.min(n - 1, Math.floor(b));
    const u = a - i,
      v = b - j,
      k = i + j * stride;
    return u + v < 1
      ? values[k] * (1 - u - v) + values[k + 1] * u + values[k + stride] * v
      : values[k + stride + 1] * (u + v - 1) +
          values[k + 1] * (1 - v) +
          values[k + stride] * (1 - u);
  }
  const floor = (x, z) => sample(heights, x, z);
  floor.rock = (x, z) => sample(weights, x, z) > 0.3;
  floor.render = (scene, cover) => {
    const geometry = new T.PlaneGeometry(2 * bound, 2 * bound, n, n).rotateX(
      -Math.PI / 2,
    );
    const colors = new Float32Array(heights.length * 3),
      c = new T.Color();
    for (let k = 0; k < heights.length; k++) {
      geometry.attributes.position.setY(k, heights[k]);
      const x = geometry.attributes.position.getX(k),
        z = geometry.attributes.position.getZ(k);
      const moss = noise(x * 0.59, z * 0.67) + 0.35 * noise(x * 1.55, z * 1.6);
      // Bake short-range occlusion once into the shared vertex colours.
      // Opposing slopes cancel on a plane, leaving the inside of gullies
      // darker and their shoulders lighter even without shadow maps.
      let shade = 0.87;
      if (Math.max(Math.abs(x), Math.abs(z)) <= bound - 4 * step) {
        const near =
          (heights[k - 1] +
            heights[k + 1] +
            heights[k - stride] +
            heights[k + stride]) *
          0.25;
        const distant =
          (heights[k - 4] +
            heights[k + 4] +
            heights[k - 4 * stride] +
            heights[k + 4 * stride]) *
          0.25;
        shade = Math.max(
          0.38,
          clamp(
            shade + 0.47 * (heights[k] - near) + 0.15 * (heights[k] - distant),
          ),
        );
      }
      c.set(0xdfd1aa).lerp(
        new T.Color(moss > 0.4 ? 0x85604c : moss < -0.32 ? 0x77733e : 0x716550),
        weights[k],
      );
      c.multiplyScalar((0.9 + 0.2 * moss + 0.23 * random()) * shade).toArray(
        colors,
        k * 3,
      );
    }
    // Soft contact shadows sit under each stone even with shadow
    // maps disabled. Bake before splitting tiles so shared edges agree.
    function groundShadow({ x, y, z }, radius) {
      const reach = 1.67 * radius + 0.18;
      const left = Math.max(0, Math.ceil((x + bound - reach) / step));
      const right = Math.min(n, Math.floor((x + bound + reach) / step));
      const top = Math.max(0, Math.ceil((z + bound - reach) / step));
      const bottom = Math.min(n, Math.floor((z + bound + reach) / step));
      for (let j = top; j <= bottom; j++) {
        const dz = j * step - bound - z;
        for (let i = left; i <= right; i++) {
          const k = j * stride + i;
          const dx = i * step - bound - x;
          const dy = heights[k] - y;
          const d2 = (dx * dx + dy * dy + dz * dz) / (reach * reach);
          if (d2 >= 1) continue;
          const light = 0.46 + 0.54 * T.MathUtils.smoothstep(d2, 0.06, 1);
          colors[k * 3] *= light;
          colors[k * 3 + 1] *= light;
          colors[k * 3 + 2] *= light;
        }
      }
    }
    const forms = [[], [], []];
    const obj = new T.Object3D();
    for (let i = 0; i < 1400; i++) {
      const x = (random() - 0.5) * site.radius * 1.65,
        z = (random() - 0.5) * site.radius * 1.65;
      if (underShip(x, z)) continue;
      const isRock = floor.rock(x, z);
      if (!isRock && random() < 0.73) continue;
      const r = 0.13 + random() ** 3 * (isRock ? 0.92 : 0.45);
      obj.position.set(x, floor(x, z) - r * 0.18, z);
      obj.scale.set(r * 1.35, r * 0.72, r);
      obj.rotation.set(random() * 0.4, random() * 6.28, random() * 0.42);
      obj.updateMatrix();
      groundShadow(obj.position, r);
      forms[i % forms.length].push({
        matrix: obj.matrix.clone(),
        position: obj.position.clone(),
        radius: r * 1.78,
        close: Math.min(18, 2.4 + 19 * r),
        level: 0,
        color: new T.Color()
          .set([0x6a5945, 0x7a7356, 0x5a503e, 0x877963][i % 4])
          .multiplyScalar(0.55 + random() * 0.6),
      });
    }
    // The height field excludes loose scree. Test the original transforms
    // so a den off camera still has the same neighbours after LOD culling.
    // Only placement and wildlife jumps use this, never the frame loop.
    const inverse = new T.Matrix4(),
      local = new T.Vector3(),
      delta = new T.Vector3();
    floor.stoneBlocks = (point, lens) => {
      const reach = lens ? lens.distanceTo(point) : 0;
      for (const stones of forms) {
        for (const stone of stones) {
          if (
            stone.position.distanceToSquared(point) >
            (stone.radius + reach) ** 2
          )
            continue;
          inverse.copy(stone.matrix).invert();
          local.copy(point).applyMatrix4(inverse);
          if (lens) {
            // Closest point on the sight line in the stone's unit sphere.
            delta.copy(lens).applyMatrix4(inverse).sub(local);
            const t = -local.dot(delta) / Math.max(1e-9, delta.lengthSq());
            local.addScaledVector(delta, T.MathUtils.clamp(t, 0, 1));
          }
          // Allow ten percent for the uneven surface of a sculpted block.
          if (local.lengthSq() < 1.1 ** 2) return true;
        }
      }
      return false;
    };
    geometry.setAttribute("color", new T.BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    const mat = new T.MeshLambertMaterial({ vertexColors: true });
    geometry.setAttribute("rockAmount", new T.BufferAttribute(weights, 1));
    cover(mat, true);
    // Cull distant patches before sending the high resolution terrain to the GPU.
    const attributes = geometry.attributes;
    const chunk = 56;
    const patches = [];
    for (let row = 0; row < n; row += chunk) {
      for (let col = 0; col < n; col += chunk) {
        const w = Math.min(chunk, n - col),
          h = Math.min(chunk, n - row);
        const tile = new T.PlaneGeometry(1, 1, w, h);
        tile.deleteAttribute("uv");
        for (const name of ["position", "normal", "color", "rockAmount"]) {
          const { itemSize, array } = attributes[name];
          const width = (w + 1) * itemSize;
          const out = new Float32Array(width * (h + 1));
          for (let j = 0; j <= h; j++) {
            const start = ((row + j) * stride + col) * itemSize;
            out.set(array.subarray(start, start + width), j * width);
          }
          tile.setAttribute(name, new T.BufferAttribute(out, itemSize));
        }
        tile.setAttribute(
          "refine",
          new T.BufferAttribute(new Uint8Array((w + 1) * (h + 1)), 1),
        );
        const mesh = new T.Mesh(tile, mat);
        tile.computeBoundingBox();
        scene.add(mesh);
        patches.push(mesh);
      }
    }
    geometry.dispose();
    const detail = nearReef(
      scene,
      patches,
      bound,
      step,
      n,
      chunk,
      heights,
      weights,
    );
    floor.cull = (position, visibility = 50, refine = true) => {
      detail(position, refine);
      // At three visibility lengths less than 0.06% of the surface colour
      // reaches the eye. Keep a full shadow frustum and exposed coastline.
      const range = Math.min(105, Math.max(37, 3.15 * visibility));
      for (const mesh of patches)
        mesh.visible =
          mesh.geometry.boundingBox.distanceToPoint(position) < range ||
          (position.y > 0 && mesh.geometry.boundingBox.max.y > -0.5);
      for (const update of stones) update(position, range);
    };
    const stone = new T.MeshLambertMaterial({ vertexColors: true });
    stone.userData.looseStone = true;
    cover(stone);
    const stones = forms.map((items, form) =>
      stoneBatches(scene, stone, items, form, noise),
    );
    // Shelters chosen after the reef grows use the same mapped stone,
    // culling and three detail levels as the original scree.
    floor.addShelterStones = (items) => {
      if (items.length)
        stones.push(stoneBatches(scene, stone, items, 1, noise));
    };
  };
  return floor;
}
