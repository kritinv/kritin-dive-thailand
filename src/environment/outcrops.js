import {
  DynamicDrawUsage,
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
  for (let i = cell(point.x - 1); i <= cell(point.x + 1); i++)
    for (let j = cell(point.y - 1); j <= cell(point.y + 1); j++)
      for (let k = cell(point.z - 1); k <= cell(point.z + 1); k++) {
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

// Fill only the near-camera batches. This layer never displaces a colony
// from the wildlife inventory or uses the coral draw budget.
export function createOutcrops(scene, index, images) {
  const bins = sampleOutcrops(scene, index);
  if (!bins.size) return;
  const bed = reefProfile(index);
  const tiers = [false, true].map((detail) => {
    const material = outcropMaterial(images, detail, bed, index);
    return Array.from({ length: forms }, (_, form) => {
      const mesh = new InstancedMesh(
        outcropShape(form, bed, detail),
        material,
        detail ? 128 : 480,
      );
      mesh.instanceMatrix.setUsage(DynamicDrawUsage);
      mesh.setColorAt(0, new Color());
      mesh.instanceColor.setUsage(DynamicDrawUsage);
      mesh.count = 0;
      mesh.frustumCulled = false;
      mesh.name = detail ? "Reef encrustation" : "Broken ledges";
      scene.add(mesh);
      return mesh;
    });
  });
  const p = new Vector3(),
    n = new Vector3(),
    x = new Vector3(),
    z = new Vector3(),
    up = new Vector3(0, 1, 0);
  const transform = new Matrix4(),
    scale = new Vector3(),
    shade = new Color(),
    sphere = new Sphere(p, 1.1);

  function reserve(point, radius) {
    nearby(bins, point, (bin, r, d2) => {
      if (d2 < (radius + 0.55 * bin[r + 7]) ** 2) bin[r + 7] = 0;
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
  function draw(camera, frustum) {
    const eye = camera.position;

    for (const tier of tiers) for (const mesh of tier) mesh.count = 0;
    if (eye.y < 0.45) {
      for (let i = cell(eye.x - 10); i <= cell(eye.x + 10); i++)
        for (let j = cell(eye.y - 10); j <= cell(eye.y + 10); j++)
          for (let k = cell(eye.z - 10); k <= cell(eye.z + 10); k++) {
            const bin = bins.get(key(i, j, k));
            if (!bin) continue;
            for (let r = 0; r < bin.length; r += stride) {
              if (!bin[r + 7]) continue;
              p.fromArray(bin, r);
              const dist = p.distanceToSquared(eye);
              if (dist > 98 || !frustum.intersectsSphere(sphere)) continue;
              n.fromArray(bin, r + 3);
              if (n.dot(z.subVectors(eye, p)) < -0.48) continue;
              const form = bin[r + 6],
                width = bin[r + 7];
              // The long axis usually follows a horizontal fracture. Limit
              // protrusion to remain within the clearance of the solid face.
              if (Math.abs(n.y) > 0.9999) x.set(n.y, -n.x, 0).normalize();
              else x.crossVectors(up, n).normalize();
              x.applyAxisAngle(n, bin[r + 8]);
              z.crossVectors(x, n);
              scale.set(
                width,
                Math.min(0.55, width * 0.67) *
                  (bed.bed === "granite" ? 0.57 : 1),
                width * bin[r + 9],
              );
              transform.makeBasis(x, n, z).scale(scale).setPosition(p);
              shade.setScalar(bin[r + 10]);
              for (let t = 0; t < 2; t++) {
                if (t === 1 && dist > 25) continue;
                const mesh = tiers[t][form];
                if (mesh.count === mesh.instanceMatrix.count) continue;
                mesh.setColorAt(mesh.count, shade);
                mesh.setMatrixAt(mesh.count++, transform);
              }
            }
          }
    }
    for (const tier of tiers)
      for (const mesh of tier) {
        mesh.visible = mesh.count > 0;
        if (!mesh.visible) continue;
        for (const attr of [mesh.instanceMatrix, mesh.instanceColor]) {
          attr.clearUpdateRanges();
          attr.addUpdateRange(0, mesh.count * attr.itemSize);
          attr.needsUpdate = true;
        }
      }
  }
  return { draw, reserve, slide };
}
