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
import { reefProfile } from "../marine/reef/reef-profiles.js";
import { outcropShape } from "./outcrop-shapes.js";
import { outcropMaterial } from "./outcrop-material.js";

const cell = (x) => Math.floor(x / 4);
const key = (x, y, z) => x + 256 * y + 65536 * z;
// Packed per 4 m cell: root XYZ, face normal XYZ, shape, width, twist,
// aspect ratio and value. Zero width reserves an animal's footprint.
const stride = 11;
const forms = 6;

// Scatter by true triangle area, including the undersides of landmark
// passages. A world-space patch field leaves channels of bare rock between
// groups. Positions stay fixed when the near-terrain grid moves.
export function sampleOutcrops(scene, index) {
  const bed = reefProfile(index),
    bins = new Map(),
    random = generator(296431 + index);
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
      (!mask && !data?.reefWall && !data?.caveWall) ||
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
      budget += area * (1.8 + 4.6 * cliff) * density;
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
        if (y > -0.74) continue;
        const patch =
          0.52 +
          0.25 * Math.cos(0.97 * x - 1.84 * y + 0.47 * z + Math.sin(z)) +
          0.18 * Math.sin(x * 3.73 + 3.11 * y - 0.93 * z) +
          0.19 * (random() - 0.5);
        if (patch < (granite ? 0.5 : 0.26 - 0.16 * bed.cover)) continue;
        const size =
          (0.25 + 0.66 * random() ** 1.2 + 0.18 * patch) * (granite ? 0.78 : 1);
        const growth = patch + 0.41 * random() > 1.32 - 0.68 * bed.cover;
        const form = growth
          ? 2 + Math.floor(random() * 4)
          : Math.floor(random() * 2);
        const id = key(cell(x), cell(y), cell(z));
        let bin = bins.get(id);
        if (!bin) {
          bin = [];
          bins.set(id, bin);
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
          (random() - 0.5) * (1.04 + 3.5 * Math.abs(n.y)),
          0.6 + 0.72 * random(),
          0.46 + 0.76 * random(),
        );
      }
    }
  }
  for (const [id, list] of bins) bins.set(id, new Float32Array(list));
  return bins;
}

// A tiny spatial query is enough to reserve space for a small animal or
// to check a swimming step, even on a very large reef.
function nearby(bins, point, visit) {
  // A second crown can sit just beyond the cell containing its foot.
  for (let i = cell(point.x - 1.6); i <= cell(point.x + 1.6); i++)
    for (let j = cell(point.y - 1.6); j <= cell(point.y + 1.6); j++)
      for (let k = cell(point.z - 1.6); k <= cell(point.z + 1.6); k++) {
        const bin = bins.get(key(i, j, k));
        if (!bin) continue;
        for (let r = 0; r < bin.length; r += stride) {
          if (!bin[r + 7]) continue;
          const x = point.x - bin[r],
            y = point.y - bin[r + 1],
            z = point.z - bin[r + 2];
          const d2 = x * x + y * y + z * z;
          if (d2 < 1) visit(bin, r, d2);
        }
      }
}

// Generate all rooted transforms while the loading screen is up. Vary
// depth along broad folds, so adjacent roots form a ridge with protruding
// crowns and recessed neighbours. All three resolutions share these poses.
function bakeRocks(bins, bed, cores) {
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
  const partners = new WeakMap();
  const crown = new Vector3(),
    axis = new Vector3();
  const p = new Vector3(),
    n = new Vector3(),
    x = new Vector3(),
    z = new Vector3(),
    up = new Vector3(0, 1, 0);
  const matrix = new Matrix4(),
    scale = new Vector3();
  const blocks = [];
  for (const [id, roots] of bins) {
    let bin = roots;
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
      x.applyAxisAngle(n, bin[r + 8]);
      z.crossVectors(x, n);
      const width = bin[r + 7];
      const ledge =
        0.5 +
        0.5 *
          Math.cos(
            0.93 * p.x +
              1.71 * p.y -
              0.53 * p.z +
              0.72 * Math.sin(p.x + 0.7 * p.z),
          );
      const lift = ledge * ledge;
      scale.set(
        width * (1.04 + 0.29 * lift),
        Math.min(0.91, width * (0.82 + 0.54 * lift)) *
          (bed.bed === "granite" ? 0.74 : 1),
        width * bin[r + 9] * (0.98 + 0.32 * lift),
      );
      matrix
        .makeBasis(x, n, z)
        .scale(scale)
        .setPosition(p)
        .toArray(matrices, i);
      if (width < 0.58 || n.y < -0.28 || n.y > 0.87 || p.y > -1.6) continue;
      // Broken spurs are concentrated along ridges. Leave the intervening
      // channels and the ceilings of swim-throughs open.
      if (lift + 0.39 * (bin[r + 10] - 0.78) < 0.59) continue;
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
      bins.set(id, bin);
      const linked = new Uint32Array(bin.length / stride);
      for (let c = 0; c < parents.length; c++) {
        const child = roots.length + c * stride;
        linked[child / stride] = parents[c] + 1;
        linked[parents[c] / stride] = child + 1;
      }
      partners.set(bin, linked);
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
    blocks.push({
      bin,
      matrices,
      sphere: new Sphere(center, Math.sqrt(12) + 1.6),
      distance: 0,
    });
  }
  return { blocks, partners };
}

export function createOutcrops(scene, index, images) {
  const bins = sampleOutcrops(scene, index);
  if (!bins.size) return;
  const bed = reefProfile(index);
  const material = outcropMaterial(images, bed, index);
  const tiers = [
    ["Reef silhouettes", 1024],
    ["Broken ledges", 480],
    ["Reef encrustation", 128],
    ["Reef crowns", 640],
  ].map(([name, limit], level) =>
    Array.from({ length: forms }, (_, form) => {
      if (level === 3 && form < 2) return null;
      const g = outcropShape(form, bed, level >= 2, level === 0 || level === 3);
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
  const { blocks, partners } = bakeRocks(bins, bed, tiers[1]);
  const meshes = tiers.flat().filter(Boolean);
  const p = new Vector3(),
    n = new Vector3(),
    offset = new Vector3(),
    sphere = new Sphere(p);
  const visible = [];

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

  function reserve(point, radius) {
    nearby(bins, point, (bin, r, d2) => {
      if (d2 < (radius + 0.55 * bin[r + 7]) ** 2) {
        bin[r + 7] = 0;
        const pair = partners.get(bin)?.[r / stride];
        if (pair) bin[pair - 1 + 7] = 0;
      }
    });
  }
  // Leave low urchins visible without opening gaps around taller colonies.
  for (const colony of scene.userData.colonies ?? []) {
    if (colony.speciesIndex === 6) reserve(colony.p, 0.052);
  }
  const previous = new Vector3(),
    step = new Vector3(),
    delta = new Vector3();
  function deflect(bin, r, d2) {
    const width = bin[r + 7];
    if (d2 > (0.17 + width * 0.5) ** 2) return;
    p.fromArray(bin, r);
    n.fromArray(bin, r + 3);
    const fromFace = delta.subVectors(previous, p).dot(n);
    const approach = step.dot(n);
    // A diver may start at a macro viewpoint against the surface. Allow
    // outward travel and never push from the back of a thin shelf.
    const clearance = 0.12 + 0.3 * width;
    if (approach < 0 && fromFace > 0 && fromFace + approach < clearance)
      step.addScaledVector(
        n,
        Math.min(-approach, clearance - fromFace - approach),
      );
  }
  function slide(position, old) {
    previous.copy(old);
    step.subVectors(position, old);
    nearby(bins, position, deflect);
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

  function draw(camera, frustum) {
    const eye = camera.position;
    for (const mesh of meshes) mesh.count = 0;
    visible.length = 0;
    if (eye.y < 0.45) {
      for (const block of blocks) {
        const dist = block.sphere.center.distanceToSquared(eye);
        if (dist > 34 * 34 || !frustum.intersectsSphere(block.sphere)) continue;
        block.distance = dist;
        visible.push(block);
      }
      // Resolve nearby structure before distant detail in crowded views.
      visible.sort((a, b) => a.distance - b.distance);
      for (const { bin, matrices } of visible) {
        for (let r = 0, i = 0; r < bin.length; r += stride, i += 16) {
          const width = bin[r + 7];
          if (!width) continue;
          p.fromArray(bin, r);
          const range = offset.subVectors(eye, p).length();
          const end = 16 + 12 * width;
          if (range >= end) continue;
          n.fromArray(bin, r + 3);
          if (n.dot(offset) < -0.64) continue;
          // Allow for the small movements between visibility updates.
          sphere.radius = 0.89 * width + 0.12 + 0.036 * range;
          if (!frustum.intersectsSphere(sphere)) continue;
          const form = bin[r + 6],
            tint = bin[r + 10];
          const near = 5.3 + 4.2 * width;
          const mix = MathUtils.smoothstep(range, near, near + 2.5);
          if (mix < 1) queue(tiers[1][form], matrices, i, tint, 1 - mix);
          if (mix > 0) {
            const mask =
              mix < 1
                ? mix - 1
                : 1 - MathUtils.smoothstep(range, 0.76 * end, end);
            queue(tiers[0][form], matrices, i, tint, mask);
          }
          const fine = 3.6 + 1.65 * width;
          const crust = MathUtils.smoothstep(range, fine - 1.55, fine);
          if (crust < 1) queue(tiers[2][form], matrices, i, tint, 1 - crust);
          const reach = 10 + 7 * width;
          if (form >= 2 && crust > 0 && range < reach) {
            const fade =
              crust < 1
                ? crust - 1
                : 1 - MathUtils.smoothstep(range, reach * 0.74, reach);
            queue(tiers[3][form], matrices, i, tint, fade);
          }
        }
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
  return { draw, preload, reserve, slide };
}
