import {
  DynamicDrawUsage,
  InstancedBufferAttribute,
  MathUtils,
  InstancedMesh,
  Matrix4,
  Vector3,
  Color,
  Sphere,
} from "three";
import { generator } from "./terrain.js";
import { bedrock } from "./bedrock.js";
import { reefProfile } from "../marine/reef/reef-profiles.js";
import { outcropShape } from "./outcrop-shapes.js";
import { outcropMaterial } from "./outcrop-material.js";

const cell = (x) => Math.floor(x / 4);
const key = (x, y, z) => x + 256 * y + 65536 * z;
// Packed per 4 m cell: root XYZ, face normal XYZ, shape, width, twist,
// aspect ratio and value. Zero width reserves an animal's footprint.
const stride = 11;
const forms = 6;
const bandsPerMetre = 16;
const maxRange = 42;
const maxScale = 1.18;

// Find both cuts from the same distribution. Only the rocks entirely
// inside the high-detail band free a slot on the coarser mesh. This
// reserves both slots throughout the blend, even on crowded walls.
function fitBands(counts, bands, high, low, near, far, split) {
  const count = counts[counts.length - 1];
  function limit(capacity, end) {
    if (count <= capacity) return end;
    let a = 0,
      b = counts.length;
    while (a < b) {
      const mid = (a + b) >>> 1;
      if (counts[mid] > capacity) b = mid;
      else a = mid + 1;
    }
    return Math.min(end, a / bandsPerMetre);
  }
  bands.near = limit(high.instanceMatrix.count, near);
  bands.full = bands.near * split;
  const inside = counts[Math.floor(bands.full * bandsPerMetre) - 1] ?? 0;
  bands.far = low ? limit(inside + low.instanceMatrix.count, far) : 0;
  // A fast pan can free a whole wall's worth of slots. A broad, linear
  // fade keeps that budget change from flashing across the centre.
  bands.fade = Math.max(bands.near, bands.far * 0.55);
}

// Scatter by true triangle area, including the undersides of landmark
// passages. A world-space patch field leaves channels of bare rock between
// groups. Positions stay fixed when the near-terrain grid moves.
export function sampleOutcrops(scene, index, walls) {
  const bed = reefProfile(index),
    bins = new Map(),
    random = generator(296431 + index),
    intertidal = generator(81737 + index);
  const granite = bed.bed === "granite";
  const density = granite ? 0.34 : 0.65 + 0.55 * bed.cover;
  const a = new Vector3(),
    b = new Vector3(),
    c = new Vector3(),
    p = new Vector3(),
    n = new Vector3();
  for (const mesh of scene.children) {
    const attributes = mesh.geometry?.attributes,
      mask = attributes?.rockAmount;
    const data = mesh.material?.userData;
    if (
      (!mask && !data?.reefWall && !data?.caveWall && !data?.graniteWall) ||
      mesh.isInstancedMesh ||
      !mesh.geometry.index
    )
      continue;
    const { position, normal } = attributes,
      faces = mesh.geometry.index.array;
    let budget = random();
    for (let j = 0; j < faces.length; j += 3) {
      const ia = faces[j],
        ib = faces[j + 1],
        ic = faces[j + 2];
      if (mask && Math.max(mask.getX(ia), mask.getX(ib), mask.getX(ic)) < 0.65)
        continue;
      a.fromBufferAttribute(position, ia);
      b.fromBufferAttribute(position, ib).sub(a);
      c.fromBufferAttribute(position, ic).sub(a);
      n.crossVectors(b, c);
      const area = n.length() * 0.5;
      if (area < 1e-8) continue;
      n.divideScalar(2 * area);
      if (n.dot(p.fromBufferAttribute(normal, ia)) < 0) n.negate();
      const cliff = 1 - Math.max(0, n.y) ** 3;
      const exposed = data?.graniteWall;
      budget +=
        area *
        (1.8 + 4.6 * cliff) *
        (exposed ? (index === 26 ? 0.075 : 0.18) : density);
      while (budget >= 1) {
        budget--;
        const u = Math.sqrt(random()),
          v = u * random();
        if (
          mask &&
          (1 - u) * mask.getX(ia) +
            (u - v) * mask.getX(ib) +
            v * mask.getX(ic) <
            0.65
        )
          continue;
        p.copy(a)
          .addScaledVector(b, u - v)
          .addScaledVector(c, v);
        const { x, y, z } = p;
        // Carry the cliff up to the surface. A separate stream keeps the
        // deeper formations stable as this narrow tidal strip is sampled.
        const shallow = y > -0.74;
        if (y > -0.055 || (shallow && n.y > 0.71)) continue;
        const sample = shallow ? intertidal : random;
        const patch =
          0.52 +
          0.25 * Math.cos(0.97 * x - 1.84 * y + 0.47 * z + Math.sin(z)) +
          0.18 * Math.sin(x * 3.73 + 3.11 * y - 0.93 * z) +
          0.19 * (sample() - 0.5);
        if (patch < (granite || exposed ? 0.5 : 0.26 - 0.16 * bed.cover))
          continue;
        const size =
          (0.25 + 0.66 * sample() ** 1.2 + 0.18 * patch) *
          (exposed ? 0.49 : granite ? 0.78 : 1) *
          (shallow ? 0.48 + 0.52 * MathUtils.smoothstep(-y, 0.03, 0.74) : 1);
        const growth =
          !shallow && patch + 0.41 * sample() > 1.32 - 0.68 * bed.cover;
        const form = growth
          ? 2 + Math.floor(sample() * 4)
          : Math.floor(sample() * 2);
        const id = key(cell(x), cell(y), cell(z));
        let bin = bins.get(id);
        if (!bin) {
          bin = [];
          bins.set(id, bin);
        }
        if (walls && !mask) {
          if (!walls.has(id)) walls.set(id, new Set());
          walls.get(id).add(bin.length);
        }
        bin.push(
          x,
          y,
          z,
          n.x,
          n.y,
          n.z,
          form,
          size,
          (sample() - 0.5) * (1.04 + 3.5 * Math.abs(n.y)),
          0.6 + 0.72 * sample(),
          0.46 + 0.76 * sample(),
        );
      }
    }
  }
  for (const [id, list] of bins) bins.set(id, new Float32Array(list));
  return bins;
}

// Generate all rooted transforms while the loading screen is up. Vary
// depth along broad folds, so adjacent roots form a ridge with protruding
// crowns and recessed neighbours. All three resolutions share these poses.
function bakeRocks(bins, bed, cores, growth, index, frame) {
  // A high point on the actual mesh makes a solid seat for another
  // stone. Keep its foot inside the first shell, even when the axis tilts.
  const summits = cores.map(({ geometry }) => {
    const pos = geometry.attributes.position,
      summit = new Vector3();
    for (let i = 0; i < pos.count; i++) {
      if (pos.getY(i) > summit.y && Math.hypot(pos.getX(i), pos.getZ(i)) < 0.21)
        summit.fromBufferAttribute(pos, i);
    }
    return summit.multiplyScalar(0.78);
  });
  const sizes = cores.map(({ geometry }, form) => {
    geometry.computeBoundingBox();
    // Corals protrude beyond the stone. Keep a single contact envelope
    // at every distance, even while the small crowns are fading in.
    const top = growth[form].geometry;
    top.computeBoundingBox();
    const { min, max } = geometry.boundingBox.clone().union(top.boundingBox);
    return new Vector3(Math.max(max.x, -min.x), max.y, Math.max(max.z, -min.z));
  });
  const crown = new Vector3(),
    axis = new Vector3(),
    tangent = new Vector3();
  const p = new Vector3(),
    n = new Vector3(),
    x = new Vector3(),
    z = new Vector3(),
    up = new Vector3(0, 1, 0);
  const matrix = new Matrix4(),
    scale = new Vector3();
  const blocks = [];
  let reach = 0;
  const seed = frame?.seed ?? index;
  const east = frame?.east ?? 0,
    south = frame?.south ?? 0;
  const field = (v, d) =>
    bedrock(p.x + east + d * v.x, p.y + d * v.y, p.z + south + d * v.z, seed);
  for (const [id, roots] of bins) {
    let bin = roots;
    let linked;
    const caps = [],
      parents = [];
    let matrices = new Float32Array((16 * bin.length) / stride);
    const center = new Vector3(
      cell(bin[0]) * 4 + 2,
      cell(bin[1]) * 4 + 2,
      cell(bin[2]) * 4 + 2,
    );
    for (let r = 0, i = 0; r < bin.length; r += stride, i += 16) {
      p.fromArray(bin, r);
      n.fromArray(bin, r + 3);
      if (Math.abs(n.y) > 0.9999) x.set(n.y, -n.x, 0).normalize();
      else x.crossVectors(up, n).normalize();
      // Tilt whole groups together across a joint. Starting every long
      // axis horizontally made the exposed cliffs look like shelves.
      const dip =
        Math.sin(
          0.66 * (p.x + east) - 0.38 * (p.z + south) + 0.28 * p.y + seed * 1.83,
        ) +
        0.54 * Math.cos(0.33 * p.x + 0.74 * p.z - 0.62 * p.y);
      x.applyAxisAngle(n, bin[r + 8] + (1 - Math.abs(n.y)) * dip);
      z.crossVectors(x, n);
      const width = bin[r + 7];
      // Follow a contour of the same fold as the underlying rock. Measure
      // its gradient in the local face, including steep, vertical walls.
      // Keep the undersides of passages and the waterline free of spurs.
      let ridge = 0;
      if (n.y > -0.28 && p.y < -1.5 && width > 0.32) {
        ridge =
          (1 - MathUtils.smoothstep(Math.abs(field(x, 0)), 0.035, 0.42)) *
          MathUtils.smoothstep(n.y, -0.28, 0.05) *
          MathUtils.smoothstep(-p.y, 1.5, 3.2) *
          MathUtils.smoothstep(width, 0.32, 0.69);
        if (ridge > 0) {
          const dx = field(x, 0.12) - field(x, -0.12);
          const dz = field(z, 0.12) - field(z, -0.12);
          tangent.copy(x).multiplyScalar(dz).addScaledVector(z, -dx);
          if (tangent.lengthSq() > 1e-7) {
            if (dz < 0) tangent.negate();
            x.lerp(tangent.normalize(), 0.94 * ridge).normalize();
            z.crossVectors(x, n);
          }
        }
      }
      const ledge =
        0.5 +
        0.5 *
          Math.cos(
            0.93 * (p.x + east) +
              1.71 * p.y -
              0.53 * (p.z + south) +
              0.72 * Math.sin(p.x + east + 0.7 * (p.z + south)),
          );
      const lift = ledge * ledge;
      // Long, low buttresses join the higher spurs. The slow variation in
      // ledge height crosses triangle and bin boundaries without restarting.
      const spur = ridge * (0.28 + 0.72 * lift);
      // Give a broken spur a thick root as well as a tall tip.
      const shoulder =
        Math.min(1, Math.abs(dip)) * Math.max(0, 1 - Math.abs(n.y));
      scale.set(
        width * (1.04 + 0.29 * lift + 1.38 * ridge),
        (Math.min(0.91, width * (0.82 + 0.54 * lift)) + 1.97 * width * spur) *
          (bed.bed === "granite" ? 0.74 : 1),
        width *
          (bin[r + 9] + 0.27 * shoulder * (1 - ridge)) *
          (1.04 + 0.31 * lift - 0.06 * ridge),
      );
      matrix
        .makeBasis(x, n, z)
        .scale(scale)
        .setPosition(p)
        .toArray(matrices, i);
      if (width < 0.58 || n.y < -0.28 || n.y > 0.87 || p.y > -1.6) continue;
      // Broken spurs are concentrated along ridges. Leave the intervening
      // channels and the ceilings of swim-throughs open.
      if (lift + 0.39 * (bin[r + 10] - 0.78) + 0.24 * ridge < 0.59) continue;
      const form = bin[r + 6];
      crown.copy(summits[form]).applyMatrix4(matrix);
      axis
        .copy(n)
        .addScaledVector(x, 0.4 * Math.sin(bin[r + 8] * 4))
        .addScaledVector(up, 0.29)
        .normalize();
      parents.push(r);
      caps.push(
        crown.x,
        crown.y,
        crown.z,
        axis.x,
        axis.y,
        axis.z,
        (form + 1 + ((r / stride) % 4)) % forms,
        width * (0.51 + 0.34 * lift),
        -0.83 * bin[r + 8] + 0.71,
        1.87 - bin[r + 9],
        bin[r + 10] * 0.83 + 0.19,
      );
    }
    // Caps occupy the same block as their parent. Keep their colliders
    // and their wildlife reservations paired with the supporting rock.
    if (caps.length) {
      bin = new Float32Array(roots.length + caps.length);
      bin.set(roots);
      bin.set(caps, roots.length);
      linked = new Uint32Array(bin.length / stride);
      for (let c = 0; c < parents.length; c++) {
        const child = roots.length + c * stride;
        linked[child / stride] = parents[c] + 1;
        linked[parents[c] / stride] = child + 1;
      }
      const extended = new Float32Array((16 * bin.length) / stride);
      extended.set(matrices);
      matrices = extended;
      for (let r = roots.length; r < bin.length; r += stride) {
        p.fromArray(bin, r);
        n.fromArray(bin, r + 3);
        x.crossVectors(up, n)
          .normalize()
          .applyAxisAngle(n, bin[r + 8]);
        z.crossVectors(x, n);
        const width = bin[r + 7];
        scale.set(width * 1.16, width, bin[r + 9] * width);
        matrix
          .makeBasis(x, n, z)
          .scale(scale)
          .setPosition(p)
          .toArray(matrices, (16 * r) / stride);
      }
    }
    // Use the actual scaled envelopes for both visibility and contact.
    // Include the distance to the foot when looking up a cap across cells.
    const bounds = new Float32Array((bin.length / stride) * 4);
    let radius = 0;
    for (let r = 0, k = 0; r < bin.length; r += stride, k += 4) {
      matrix.fromArray(matrices, k * 4);
      scale.setFromMatrixScale(matrix).multiply(sizes[bin[r + 6]]);
      scale.toArray(bounds, k);
      const extent = scale.length();
      bounds[k + 3] = extent;
      p.fromArray(bin, r);
      radius = Math.max(radius, center.distanceTo(p) + extent);
      const parent = linked?.[r / stride];
      const offset =
        r >= roots.length ? p.distanceTo(crown.fromArray(bin, parent - 1)) : 0;
      reach = Math.max(reach, extent + offset);
    }
    const block = {
      bin,
      rootEnd: roots.length,
      linked,
      matrices,
      bounds,
      sphere: new Sphere(center, radius),
      ranges: new Float32Array(bin.length / stride),
    };
    bins.set(id, block);
    blocks.push(block);
  }
  return { blocks, reach };
}

export function createOutcrops(scene, index, images, terrainFrame) {
  let walls = new Map();
  const bins = sampleOutcrops(scene, index, walls);
  if (!bins.size) return;
  const bed = reefProfile(index);
  const material = outcropMaterial(images, bed, index, scene.userData.polypMap);
  const hosts = [];
  // Reserve most slots for silhouettes. At the dense end the cheaper
  // meshes take over earlier while the nearest ledges keep their detail.
  const tiers = [
    ["Reef silhouettes", 1152],
    ["Broken ledges", 392],
    ["Reef encrustation", 96],
    ["Reef crowns", 600],
  ].map(([name, limit], level) =>
    Array.from({ length: forms }, (_, form) => {
      if (level === 3 && form < 2) return null;
      const g = outcropShape(
        form,
        bed,
        level >= 2,
        level === 0 || level === 3,
        hosts[form],
      );
      if (level === 1) hosts[form] = g;
      const coverage = new InstancedBufferAttribute(new Float32Array(limit), 1);
      g.setAttribute("coverage", coverage.setUsage(DynamicDrawUsage));
      const mesh = new InstancedMesh(g, material, limit);
      mesh.instanceMatrix.setUsage(DynamicDrawUsage);
      mesh.setColorAt(0, new Color());
      mesh.instanceColor.setUsage(DynamicDrawUsage);
      mesh.count = 0;
      mesh.frustumCulled = false;
      mesh.name = name;
      scene.add(mesh);
      return mesh;
    }),
  );
  const { blocks, reach } = bakeRocks(
    bins,
    bed,
    tiers[1],
    tiers[2],
    index,
    terrainFrame,
  );
  const meshes = tiers.flat().filter(Boolean);
  const p = new Vector3(),
    n = new Vector3(),
    offset = new Vector3(),
    sphere = new Sphere(p);
  const visible = [];
  const profiles = tiers[0].map(() => {
    // Both layers share the same histogram, accumulated once per draw.
    const counts = new Uint32Array(maxRange * bandsPerMetre);
    return { counts, stone: {}, growth: {} };
  });

  // Upload every variant on the hidden entry frame. Some sites have no
  // rock in view at the stern so compiling visible materials alone misses
  // the first close encounter. The empty batches cover zero pixels.
  function preload(render) {
    const empty = meshes.filter((m) => m.count === 0);
    for (const mesh of empty) {
      mesh.visible = true;
      mesh.count = 1;
      const mask = mesh.geometry.attributes.coverage;
      mask.setX(0, 0);
      mask.needsUpdate = true;
    }
    try {
      render();
    } finally {
      for (const mesh of empty) {
        mesh.count = 0;
        mesh.visible = false;
      }
    }
  }

  const along = new Vector3(),
    across = new Vector3();
  function nearby(point, pad, visit) {
    const span = reach + pad;
    for (let i = cell(point.x - span); i <= cell(point.x + span); i++)
      for (let j = cell(point.y - span); j <= cell(point.y + span); j++)
        for (let k = cell(point.z - span); k <= cell(point.z + span); k++) {
          const block = bins.get(key(i, j, k));
          if (!block) continue;
          const { bin, bounds, matrices } = block;
          for (let r = 0, b = 0; r < bin.length; r += stride, b += 4) {
            if (!bin[r + 7]) continue;
            p.fromArray(bin, r);
            offset.subVectors(point, p);
            if (offset.lengthSq() > (bounds[b + 3] + pad) ** 2) continue;
            // Project into the two tangent axes of this particular ridge.
            // A thin face can be several times longer than it is wide.
            along
              .fromArray(matrices, b * 4)
              .normalize()
              .divideScalar(bounds[b] + pad);
            across
              .fromArray(matrices, b * 4 + 8)
              .normalize()
              .divideScalar(bounds[b + 2] + pad);
            const u = offset.dot(along),
              v = offset.dot(across);
            const run = u * u + v * v;
            if (run >= 1) continue;
            n.fromArray(bin, r + 3);
            const height = bounds[b + 1];
            visit(block, r, height, u, v, Math.sqrt(1 - run));
          }
        }
  }
  function reserve(point, radius) {
    nearby(point, radius, ({ bin, linked }, r, height, u, v, taper) => {
      if (Math.abs(offset.dot(n)) < (height + radius) * taper) {
        bin[r + 7] = 0;
        const pair = linked?.[r / stride];
        if (pair) bin[pair - 1 + 7] = 0;
      }
    });
  }
  // A high crest can bury every tentacle on a low bed. Reserve only
  // the living crown so nearby folds and the underlying floor remain.
  const livingTip = new Vector3();
  for (const colony of scene.userData.colonies ?? []) {
    const type = colony.speciesIndex;
    if (type === 6) reserve(colony.p, 0.052);
    else if (
      type === 5 ||
      type === 0 ||
      type === 2 ||
      type === 4 ||
      type === 8
    ) {
      const high = type === 4 ? 0.34 : type === 5 ? 0.27 : 0.23;
      livingTip.set(0, high, 0).applyMatrix4(colony.transform);
      const margin = type === 5 ? 0.21 : type === 4 ? 0.195 : 0.103;
      reserve(livingTip, margin * colony.scale);
    }
  }
  const previous = new Vector3(),
    requested = new Vector3(),
    step = new Vector3(),
    delta = new Vector3();
  function deflect(block, r, height, u, v, taper) {
    const fromFace = delta.subVectors(previous, p).dot(n);
    const approach = step.dot(n);
    // A diver may start at a macro viewpoint against the surface. Allow
    // outward travel and never push from the back of a thin shelf.
    const clearance = (0.12 + 0.92 * height) * taper;
    if (fromFace <= 0 || fromFace + approach >= clearance) return;
    if (approach < 0)
      step.addScaledVector(
        n,
        Math.min(-approach, clearance - fromFace - approach),
      );
    else if (height > 0.48 && Math.abs(requested.dot(n)) < 1e-6) {
      // A sideways pass can hit a projecting spur before reaching the
      // underlying wall. Remove just the inward part of that motion.
      delta
        .copy(along)
        .multiplyScalar(u)
        .addScaledVector(across, v)
        .normalize();
      step.addScaledVector(delta, Math.max(0, -step.dot(delta)));
    }
  }
  function slide(position, old) {
    previous.copy(old);
    step.subVectors(position, old);
    requested.copy(step);
    nearby(position, 0.12, deflect);
    position.copy(old).add(step);
  }
  function queue(mesh, matrices, base, tint, coverage) {
    if (mesh.count === mesh.instanceMatrix.count) return;
    const index = mesh.count++;
    const matrix = mesh.instanceMatrix.array;
    for (let j = 0; j < 16; j++) matrix[index * 16 + j] = matrices[base + j];
    mesh.instanceColor.setXYZ(index, tint, tint, tint);
    mesh.geometry.attributes.coverage.setX(index, coverage);
  }

  function layer(bands, high, low, distance, matrices, base, tint) {
    const mix = MathUtils.smoothstep(distance, bands.full, bands.near);
    if (mix < 1) queue(high, matrices, base, tint, 1 - mix);
    if (mix > 0 && distance < bands.far) {
      const fade =
        mix < 1
          ? mix - 1
          : Math.min(1, (bands.far - distance) / (bands.far - bands.fade));
      queue(low, matrices, base, tint, fade);
    }
  }

  function draw(camera, frustum, visibility = 15) {
    const eye = camera.position;
    for (const mesh of meshes) mesh.count = 0;
    for (const { counts } of profiles) counts.fill(0);
    visible.length = 0;

    // Let water obscure the silhouette first. Large overhangs get a
    // longer reach than narrow chips within the same fixed draw budget.
    const end = MathUtils.clamp(1.6 * visibility, 28, maxRange);
    const crowns = MathUtils.clamp(6.5 + 0.53 * visibility, 14.5, 21);
    for (const block of blocks) {
      const limit = maxScale * end + block.sphere.radius;
      if (
        block.sphere.center.distanceToSquared(eye) > limit * limit ||
        !frustum.intersectsSphere(block.sphere)
      )
        continue;
      const { bin, bounds, ranges } = block;
      visible.push(block);
      ranges.fill(Infinity);
      for (let r = 0, i = 0; r < bin.length; r += stride, i++) {
        const width = bin[r + 7];
        if (!width) continue;
        p.fromArray(bin, r);
        const extent = bounds[4 * i + 3];
        const scale = Math.min(maxScale, 0.65 + 0.3 * width + 0.26 * extent);
        const range = offset.subVectors(eye, p).length();
        if (range >= end * scale) continue;
        sphere.radius = extent + 0.12 + 0.036 * range;
        if (!frustum.intersectsSphere(sphere)) continue;
        // Ease the back of a ridge out as the diver rounds it. A
        // binary normal test can reveal a whole flank in one frame.
        const facing = n.fromArray(bin, r + 3).dot(offset);
        const distance = Math.fround(
          Math.max(range / scale, (-0.02 - facing) * (end / 1.9)),
        );
        if (distance >= end) continue;
        ranges[i] = distance;
        profiles[bin[r + 6]].counts[Math.floor(distance * bandsPerMetre)]++;
      }
    }

    // When a pool fills, move the detail boundary smoothly toward the
    // diver. A whole cell can no longer win or lose its place in a sort.
    for (let f = 0; f < forms; f++) {
      const { counts, stone, growth } = profiles[f];
      for (let j = 1; j < counts.length; j++) counts[j] += counts[j - 1];
      fitBands(counts, stone, tiers[1][f], tiers[0][f], 10.15, end, 0.76);
      fitBands(counts, growth, tiers[2][f], tiers[3][f], 5.05, crowns, 0.7);
    }
    for (const { bin, matrices, ranges } of visible) {
      for (let r = 0, i = 0; r < bin.length; r += stride, i++) {
        const d = ranges[i];
        if (d === Infinity) continue;
        const form = bin[r + 6],
          tint = bin[r + 10];
        const { stone, growth } = profiles[form];
        if (d >= stone.far) continue;
        layer(stone, tiers[1][form], tiers[0][form], d, matrices, 16 * i, tint);
        if (d < growth.near || d < growth.far)
          layer(
            growth,
            tiers[2][form],
            tiers[3][form],
            d,
            matrices,
            16 * i,
            tint,
          );
      }
    }
    for (const mesh of meshes) {
      mesh.visible = mesh.count > 0;
      if (!mesh.visible) continue;
      for (const attr of [
        mesh.instanceMatrix,
        mesh.instanceColor,
        mesh.geometry.attributes.coverage,
      ]) {
        attr.clearUpdateRanges();
        attr.addUpdateRange(0, mesh.count * attr.itemSize);
        attr.needsUpdate = true;
      }
    }
  }
  // Bake only after macro viewpoints have reserved their space. Upper
  // spurs rest on other rocks and do not touch the wall or seabed.
  // Reuse the vectors and matrices while visiting the surviving feet.
  function shadeFeet(shadeFloor, shadeWall) {
    if (!walls) return;
    const point = new Vector3(),
      transform = new Matrix4();
    for (const [id, { bin, matrices, rootEnd }] of bins) {
      const wall = walls.get(id);
      for (let r = 0, i = 0; r < rootEnd; r += stride, i += 16) {
        const width = bin[r + 7];
        if (!width) continue;
        const onWall = wall?.has(r);
        if (width < (onWall ? 0.16 : 0.34)) continue;
        const paint = onWall ? shadeWall : shadeFloor;
        paint?.(
          point.fromArray(bin, r),
          width,
          transform.fromArray(matrices, i),
          true,
        );
      }
    }
    walls = null;
  }
  return { draw, preload, reserve, slide, shadeFeet };
}
