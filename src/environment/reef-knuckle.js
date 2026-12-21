import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  IcosahedronGeometry,
  Int8BufferAttribute,
  MathUtils,
  Triangle,
  Vector3,
} from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { generator } from "./terrain.js";

const { sin, cos, sqrt, abs } = Math;
const { smoothstep } = MathUtils;

function sphere(detail) {
  const raw = new IcosahedronGeometry(1, detail);
  raw.deleteAttribute("normal");
  raw.deleteAttribute("uv");
  const geometry = mergeVertices(raw);
  raw.dispose();
  return geometry;
}

// The two subdivisions have two and six segments along each original
// edge. Match directions before the surface is sculpted, so every coarse
// edge has two additional samples on the detailed skin.
let unit, layout;
const silhouettes = [];
function topology() {
  const base = sphere(1);
  const directions = (mesh) => {
    const pos = mesh.attributes.position;
    return Array.from({ length: pos.count }, (_, i) =>
      new Vector3().fromBufferAttribute(pos, i),
    );
  };
  const axes = directions(unit);
  const nearest = (d) =>
    axes.reduce((best, v, i) => (v.dot(d) > axes[best].dot(d) ? i : best), 0);
  const corners = directions(base).map(nearest);
  const faces = [],
    edges = [];
  const third = (a, b) =>
    nearest(axes[a].clone().multiplyScalar(2).add(axes[b]));
  for (let i = 0; i < base.index.count; i += 3) {
    const face = [0, 1, 2].map((j) => corners[base.index.getX(i + j)]);
    faces.push(face);
    for (let j = 0; j < 3; j++) {
      const a = face[j],
        b = face[(j + 1) % 3];
      if (a < b) edges.push([a, b, third(a, b), third(b, a)]);
    }
  }
  base.dispose();
  return { faces, edges, axes };
}

// Preserve the exposed shoulders and deep cuts that would change shape
// most in the transition. Each split replaces both faces sharing an edge.
// Cache only the indices, once per bed profile and form. A different
// shoulder can require a different selection of supporting vertices.
function silhouette(pos) {
  const { faces, edges, axes } = (layout ??= topology());
  const p = axes.map((_, i) => new Vector3().fromBufferAttribute(pos, i));
  const line = new Vector3(),
    bend = new Vector3();
  const ranked = edges.map(([a, b, m, n]) => {
    line.subVectors(p[b], p[a]).normalize();
    function score(i) {
      bend.subVectors(p[i], p[a]);
      bend.addScaledVector(line, -bend.dot(line));
      const exposure = 0.085 + Math.max(0, p[i].y);
      return bend.length() * exposure * (bend.dot(axes[i]) > 0 ? 1.5 : 1);
    }
    const left = score(m),
      right = score(n);
    return { a, b, mid: left > right ? m : n, error: Math.max(left, right) };
  });
  ranked.sort((a, b) => b.error - a.error);
  const mesh = faces.slice();
  const tri = new Triangle(),
    normal = new Vector3(),
    child = new Vector3();
  function sound(a, b, c) {
    tri.set(p[a], p[b], p[c]);
    const scale =
      p[a].distanceToSquared(p[b]) +
      p[b].distanceToSquared(p[c]) +
      p[c].distanceToSquared(p[a]);
    return (
      tri.getArea() > 0.033 * scale && tri.getNormal(child).dot(normal) > 0.12
    );
  }
  for (const { a, b, mid } of ranked) {
    const pair = [];
    for (let i = 0; i < mesh.length; i++) {
      const face = mesh[i];
      const u = face.indexOf(a),
        v = face.indexOf(b);
      if (u < 0 || v < 0) continue;
      const [s, t] = (u + 1) % 3 === v ? [a, b] : [b, a];
      const w = face[3 - u - v];
      tri.set(p[s], p[t], p[w]).getNormal(normal);
      if (!sound(s, mid, w) || !sound(mid, t, w)) break;
      pair.push({ i, s, t, w });
    }
    if (pair.length !== 2) continue;
    for (const { i, s, t, w } of pair) {
      mesh[i] = [s, mid, w];
      mesh.push([mid, t, w]);
    }
    if (mesh.length >= 144) break;
  }
  const indices = mesh.flat();
  const samples = [...new Set(indices)];
  return { samples, index: indices.map((i) => samples.indexOf(i)) };
}

function distantSkin(form, fine) {
  const { samples, index } = (silhouettes[form] ??= silhouette(
    fine.attributes.position,
  ));
  const far = new BufferGeometry();
  for (const [name, source] of Object.entries(fine.attributes)) {
    const size = source.itemSize;
    const attr = new BufferAttribute(
      source.array.slice(0, samples.length * size),
      size,
      source.normalized,
    );
    samples.forEach((id, i) => attr.copyAt(i, source, id));
    far.setAttribute(name, attr);
  }
  far.setIndex(index);
  fine.dispose();
  return far;
}

// All the lobes contain the origin. Each ray therefore crosses the skin
// exactly once, even under an overhang. Weld the unit sphere before sampling
// so the normals stay continuous and the two resolutions share directions.
export function reefKnuckle(form, bed, coarse = false) {
  const random = generator(16361 + 233 * form);
  // The encrustations in outcropShape are planted relative to this height.
  const height = 0.25 + random() * 0.17;
  const geo = (unit ??= sphere(5)).clone();
  const pos = geo.attributes.position;
  const colors = new Float32BufferAttribute(new Float32Array(pos.count * 3), 3);
  const pigment = new Color();
  const stone = new Color(bed.stone).lerp(new Color(0x4a3e3a), 0.54);
  const crust = new Color(bed.crust).lerp(stone, 0.68);

  // Outstretched fingers, low buttresses and a taller broken spur on one
  // shoulder. Each ellipsoid leans outwards along its own bedding plane.
  const lobes = [];
  const phase = form * 2.4;
  const count = 5 + (form % 3);
  function lobe(angle, rise, length, width) {
    const run = sqrt(1 - rise * rise);
    const a = length * 0.57;
    lobes.push({
      x: cos(angle) * run,
      y: rise,
      z: sin(angle) * run,
      offset: length - a,
      axial: 1 / (a * a),
      across: 1 / (width * width),
    });
  }
  for (let i = 0; i < count; i++) {
    const angle = phase + (i * 2 * Math.PI) / count + random() * 0.33;
    lobe(
      angle,
      random() * 0.76 - 0.27,
      1.16 + random() * 0.27,
      0.42 + random() * 0.29,
    );
    lobe(
      angle + 0.47,
      random() * 0.45 - 0.16,
      1.07 + random() * 0.31,
      0.28 + random() * 0.14,
    );
  }
  lobe(phase + 1.3, 0.71, 1.58 + random() * 0.24, 0.39 + 0.19 * random());
  lobe(phase + 1.84, 0.5, 1.43, 0.31);

  // Each shoulder grows out of the same closed skin. The asymmetric
  // fork on its crest carries on past the base rather than repeating
  // a whole second stone above the first.
  function spread(v, limit, foot) {
    return v * (1 + (foot - 1) * (1 - smoothstep(abs(v), 0.32 * limit, limit)));
  }
  // Bare outcrops have a low, swept shoulder. On more heavily covered
  // walls a second rib rises beside it. Cut the space between them out
  // of this surface so there is no joint between stacked rocks.
  const profile = bed.cover < 0.4 ? 0 : bed.cover < 0.72 ? 1 : 2;
  const side = form % 2 ? 1 : -1;
  const rise = [0.28, 0.093, 0.19, 0.074, 0.242, 0.14][form];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    const grain = sin(9 * x - 4 * y + phase) * cos(8 * z + 2 * x);
    const chips = cos(19 * y + 5 * z) * sin(17 * x - 11 * z + phase);
    let r = 0.84 + 0.035 * y;
    let joint = 0;
    for (const s of lobes) {
      const axis = x * s.x + y * s.y + z * s.z;
      if (axis <= 0) continue;
      // Positive root of the ray/ellipsoid quadratic. Round just the
      // intersection and retain its depth for shadow between neighbours.
      const a = axis * axis * s.axial + (1 - axis * axis) * s.across;
      const b = axis * s.offset * s.axial;
      const c = 1 - s.offset * s.offset * s.axial;
      const outer = (b + sqrt(b * b + a * c)) / a;
      const blend = Math.max(0, 1 - abs(r - outer) / 0.13);
      if (outer > r) joint = 0;
      joint = Math.max(joint, blend);
      r = Math.max(r, outer) + 0.0325 * blend * blend;
    }
    const recess = 1 - smoothstep(y, -0.66, 0.08);
    r *= 1 + 0.065 * grain + 0.043 * chips;

    // A split along the bedding plane ends at one shoulder. The crown
    // stays just beneath the polyps while projecting tips rise above them.
    const seam = abs(
      x * cos(phase) + z * sin(phase) + 0.26 * y + 0.054 * grain,
    );
    const cleft =
      (1 - smoothstep(seam, 0.025, 0.185)) * smoothstep(y, -0.6, 0.46);
    let h = 0.34 + 0.54 * y * r - 0.1 * cleft;
    const span = r * (1 - 0.26 * recess - 0.096 * cleft);
    const px = x * span * 0.431 + 0.038 * y,
      pz = z * span * 0.318;
    // The cluster of cup mouths has a fixed centre in outcropShape.
    // Ease the saddle towards the base of the cups only under that patch.
    let free = 1;
    if (form >= 2 && y > 0) {
      const d = Math.hypot(
        px - 0.175 * cos(form * 1.54),
        pz - 0.086 * sin(form * 1.54),
      );
      free = smoothstep(d, 0.19, 0.32);
      h +=
        (Math.max(h, 0.785 + 0.017 * grain) - h) *
        (1 - smoothstep(d, 0.145, 0.23)) *
        smoothstep(y, 0.22, 0.56);
    }
    const axial = x * side + 0.19 * z;
    const reach = free * smoothstep(y, -0.26, 0.81);
    const main = smoothstep(0.79 * y + 0.65 * axial + 0.13 * grain, 0.46, 1);
    const toe = smoothstep(0.75 * y - 0.61 * axial - 0.39 * z, 0.51, 1);
    const branch = (main + 0.48 * toe) * reach;
    const seamZ = z - 0.25 * x + 0.085 * grain;
    const notch = 1 - smoothstep(abs(seamZ), 0.04, 0.31);
    const rib = smoothstep(seamZ * side, -0.24, 0.32);
    const extension =
      rise *
      branch *
      (1 - 0.6 * notch) *
      (0.6 + 0.18 * profile + (profile - 1) * 0.29 * rib);
    // This oblique fissure opens above the toe and fades before the
    // colony saddle. Carry its depression into both the profile and shade.
    const line =
      axial - 0.49 * y + 0.36 * z + 0.077 * grain + 0.14 * sin(phase);
    const split = reach * (1 - smoothstep(abs(line), 0.038, 0.27));
    const cut = split * (0.084 + 0.034 * profile);
    // Merge the shoulder into the supporting stone. A low, broad skirt
    // intersects the wall even where the underlying face falls away.
    // Leave the summit under each fixed colony at its original height.
    const shoulder = free * (1 - smoothstep(y, -0.35, 0.78));
    const toeDepth = shoulder * (form < 2 ? 0.24 : 0.15);
    const foot = 1 + shoulder * (0.29 + 0.086 * grain);
    const ledgeX = px * (1 - cut) + side * (0.49 * extension + 0.061 * reach);
    const ledgeZ = pz * (1 - cut) + (0.25 * z + 0.13 * cos(phase)) * extension;
    pos.setXYZ(
      i,
      spread(ledgeX, 0.64, foot),
      (h - toeDepth - cut) * height + extension * (1 - 0.48 * split),
      spread(ledgeZ, 0.49, foot),
    );
    const shade =
      (0.055 + 1.06 * smoothstep(h, 0.01, 0.68)) *
      (1 - 0.52 * joint) *
      (1 - 0.61 * cleft) *
      (1 - 0.43 * notch * branch) *
      (1 - 0.55 * split) *
      (0.96 + 0.18 * grain + 0.12 * chips);
    pigment
      .copy(stone)
      .lerp(crust, bed.cover * smoothstep(grain + 0.6 * z, -0.52, 0.68))
      .multiplyScalar(shade);
    colors.setXYZ(i, pigment.r, pigment.g, pigment.b);
  }
  geo.setAttribute("color", colors);
  geo.setAttribute(
    "growth",
    new Int8BufferAttribute(new Int8Array(pos.count * 3), 3, true),
  );
  geo.computeVertexNormals();
  return coarse ? distantSkin(profile * 6 + form, geo) : geo;
}
