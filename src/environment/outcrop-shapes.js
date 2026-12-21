import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Int8BufferAttribute,
  Ray,
  Triangle,
  Vector3,
} from "three";
import { reefKnuckle } from "./reef-knuckle.js";
import { generator } from "./terrain.js";

// Local +Y is out of the rock. Separate the broad, undercut silhouettes
// from the much smaller organisms so only the latter need a short draw range.
export function outcropShape(form, bed, detail, coarse = false, rock) {
  if (!detail) return reefKnuckle(form, bed, coarse);
  const random = generator(16361 + 233 * form);
  const positions = [],
    colors = [],
    tissue = [],
    crowns = [],
    faces = [];
  const stone = new Color(bed.stone).lerp(new Color(0x4a3e3a), 0.62);
  const crust = new Color(bed.crust).lerp(stone, 0.78);
  const color = new Color();
  const circle = Math.PI * 2;
  // Work in the shared outcrop's local frame. A support can have several
  // folds below the same point, so use the highest intersection. This
  // runs only when the template is built, never per instance or frame.
  const support = rock ?? reefKnuckle(form, bed);
  const ray = new Ray(new Vector3(), new Vector3(0, -1, 0));
  const triangle = new Triangle(),
    hit = new Vector3();
  function seat(x, z, cover = 0) {
    ray.origin.set(x, 1, z);
    let y = 0;
    function trace(vertices, indices, end) {
      for (let i = 0; i < end; i += 3) {
        triangle.a.fromArray(vertices, 3 * indices[i]);
        triangle.b.fromArray(vertices, 3 * indices[i + 1]);
        triangle.c.fromArray(vertices, 3 * indices[i + 2]);
        if (
          ray.intersectTriangle(triangle.a, triangle.b, triangle.c, true, hit)
        )
          y = Math.max(y, hit.y);
      }
    }
    trace(
      support.attributes.position.array,
      support.index.array,
      support.index.count,
    );
    if (cover) trace(positions, faces, cover);
    return y;
  }
  const mounds = [];
  // Shade the valleys between adjacent crowns, including the side that
  // faces a taller neighbour. Both detail tiers use these same colours.
  function shelter(x, y, z, own) {
    let nearest = 2;
    for (const mound of mounds) {
      if (mound === own) continue;
      const dx = (x - mound.x) / mound.rx,
        dz = (z - mound.z) / mound.rz;
      const dy = Math.max(0, y - mound.y) / mound.ry;
      nearest = Math.min(nearest, dx * dx + dy * dy + dz * dz);
    }
    return 0.46 + (0.54 * Math.max(0, nearest - 0.85)) / 1.15;
  }
  // Non-circular rings, a recessed foot, overhanging shoulder, and broken
  // crown. Additional rings turning back inwards form the throats of cups.
  function build(
    x,
    y,
    z,
    rx,
    ry,
    rz,
    profile,
    sides,
    pigment,
    roughness,
    // A signed material tag keeps cups (-1), stone (0) and domes (1)
    // in the same batch. Each connected surface has a single tag.
    kind = 0,
    lean = 0,
    own,
  ) {
    const start = tissue.length / 3,
      phase = random() * circle;
    const tilt = random() * 0.42 - 0.21;
    for (let row = 0; row < profile.length; row++) {
      const [height, radius, shade] = profile[row];
      if (!radius) {
        // Use a single shared apex so the fan has a continuous normal.
        const tip = tissue.length / 3;
        const px = x + rx * lean * height,
          py = y + ry * height,
          pz = z + rz * tilt * height;
        positions.push(px, py, pz);
        const value = shade * shelter(px, py, pz, own);
        colors.push(pigment.r * value, pigment.g * value, pigment.b * value);
        tissue.push(127 * kind, 0, 0);
        const last = tip - sides;
        for (let i = 0; i < sides; i++)
          faces.push(last + i, tip, last + ((i + 1) % sides));
        break;
      }
      for (let i = 0; i < sides; i++) {
        const a = (i * circle) / sides;
        const seam =
          Math.sin(a * 3 + phase) +
          0.65 * Math.cos(a * 5 - phase) +
          0.42 * Math.cos(a * 7 + phase + height * 3);
        const r =
          radius * (1 + roughness * (seam * 0.16 + (random() - 0.5) * 0.23));
        const u = r * Math.cos(a),
          v = r * Math.sin(a);
        // Dampen the fluting near the apex. On a long, raked spur a
        // crease crossing over the next ring would form a needle.
        const h =
          height +
          roughness *
            radius *
            Math.min(0.16, 0.53 * (1 - height)) *
            (0.49 * seam + 0.47 * (random() - 0.5) + tilt * u);
        // Only the two main shoulders reach down to the underlying wall.
        // Smaller lobes and cups bury their feet locally in the host.
        const root = !row && (own === mounds[0] || own === mounds[1]);
        const px = x + rx * (u + lean * h),
          py = root ? Math.min(-0.035, y + ry * h) : y + ry * h,
          pz = z + rz * (v + tilt * h);
        positions.push(px, py, pz);
        color
          .copy(pigment)
          .multiplyScalar(
            shade *
              (0.84 + 0.32 * random()) *
              (1 + 0.15 * roughness * seam) *
              shelter(px, py, pz, own),
          );
        colors.push(color.r, color.g, color.b);
        // The last two signed bytes carry the local radius and direction.
        // The radial ridges continue over the lip into the recessed throat.
        const k = kind === -1 ? 96 : 0;
        tissue.push(127 * kind, Math.round(k * u), Math.round(k * v));
        if (!row) continue;
        const l = start + (row - 1) * sides,
          a0 = l + i,
          b0 = l + ((i + 1) % sides);
        faces.push(a0, a0 + sides, b0, b0, a0 + sides, b0 + sides);
      }
    }
    // Keep the coloured mounds from the same vertices at medium range.
    // Sampling these rings preserves the exact placement, colour and normals.
    if (coarse) {
      const steps = [0, 2, 4, 6, 8, 10];
      const tip = tissue.length / 3 - 1;
      for (let j = 0; j < steps.length; j++) {
        const a = start + steps[j],
          b = start + steps[(j + 1) % steps.length];
        for (const [lower, upper] of [
          [0, 3],
          [3, 4],
        ]) {
          const lo = lower * sides,
            hi = upper * sides;
          crowns.push(a + lo, a + hi, b + lo, b + lo, a + hi, b + hi);
        }
        crowns.push(a + 4 * sides, tip, b + 4 * sides);
        if (j > 0 && j < steps.length - 1) crowns.push(start, a, b);
      }
    }
    // Seal the foot where an anchor meets the edge of an overhang.
    for (let i = 1; i < sides - 1; i++)
      faces.push(start, start + i, start + i + 1);
  }
  const lobe = [
    [-1.14, 0.56, 0.035],
    [-0.32, 0.78, 0.079],
    [0.06, 0.96, 0.33],
    [0.51, 1, 0.72],
    [0.82, 0.77, 1],
    [0.97, 0.42, 1.21],
    [1, 0, 1.1],
  ];
  const cup = [
    [-1.18, 0.94, 0.08],
    [0.32, 0.82, 0.45],
    [0.86, 1.01, 0.97],
    [1, 0.78, 1.65],
    [0.64, 0.48, 0.24],
    [0.12, 0, 0.026],
  ];
  // Keep a distinct, largely exposed granite morphology. Other variants
  // support ochre mounds, sprawling rust crust and colonies of pale cups.
  const bare = form === 0 || form === 1;
  const dome = form === 2 || form === 3;
  const warm = [0xab905d, 0x90784b, 0xb46430, 0x834036];
  const colony = new Color(bare ? bed.stone : warm[form - 2]);
  if (!bare)
    colony.lerp(new Color(dome ? bed.stone : bed.crust), dome ? 0.18 : 0.38);
  const a0 = form * 1.54;
  // Two uneven shoulders, each with a run of smaller lobes growing
  // away from its crest. Keep the lower crust broad and close to the
  // supporting surface while the ochre forms retain a rounded crown.
  for (let i = 0; i < 9; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const rank = Math.floor(i / 2);
    const a = a0 + side * (0.8 + rank * 1.04 + random() * 0.4);
    const run = rank ? 0.088 + 0.036 * rank : 0;
    const x = side * 0.112 - 0.07 * Math.cos(a0) + run * Math.cos(a);
    const z = 0.056 * side * Math.cos(2 * a0) + run * 0.77 * Math.sin(a);
    const radius = (0.132 - 0.014 * rank) * (0.73 + 0.39 * random());
    const rx = radius * (dome ? 1.03 : 1.25);
    const rz = radius * (0.84 + 0.39 * random());
    const ry = radius * (dome ? 1.14 : 0.64) * (0.76 + 0.48 * random());
    const y = seat(x, z) + ry * (0.06 + 0.12 * random());
    mounds.push({ x, y, z, rx, ry, rz, lean: 0.22 * Math.cos(a) });
  }
  for (const mound of mounds) {
    const { x, y, z, rx, ry, rz, lean } = mound;
    build(
      x,
      y,
      z,
      rx,
      ry,
      rz,
      lobe,
      11,
      bare ? stone : colony,
      dome ? 0.41 : 0.78,
      dome ? 1 : 0,
      lean,
      mound,
    );
  }
  if (!coarse)
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4 + form + 0.42 * random(),
        radius = 0.052 + random() * 0.069;
      const x = (0.27 + 0.13 * random()) * Math.cos(a),
        z = (0.18 + 0.08 * random()) * Math.sin(a);
      build(
        x,
        seat(x, z),
        z,
        radius * 1.25,
        radius * (0.63 + 0.37 * random()),
        radius,
        lobe,
        6,
        i % 3 ? crust : stone,
        0.85,
      );
    }
  if (!bare && !coarse) {
    const ivory = new Color([0xe7b97d, 0xc6a473, 0xf9a43c, 0xe2c395][form - 2]);
    // Seat each mouth on the upper skin of the joined rock and lobes.
    // Earlier cups must never raise the next one into a tower.
    const skin = faces.length;
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4,
        r = 0.045 * Math.sqrt(i);
      const radius = 0.012 + 0.014 * random();
      const u = 0.175 * Math.cos(a0) + r * Math.cos(a),
        v = 0.086 * Math.sin(a0) + r * Math.sin(a);
      build(
        u,
        seat(u, v, skin),
        v,
        radius,
        radius * (1.48 + 0.93 * random()),
        radius,
        cup,
        7,
        ivory,
        0.34,
        -1,
        (random() - 0.5) * 0.72,
      );
    }
  }
  if (!rock) support.dispose();
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new Float32BufferAttribute(colors, 3));
  geo.setAttribute("growth", new Int8BufferAttribute(tissue, 3, true));
  geo.setIndex(faces);
  geo.computeVertexNormals();
  if (coarse) geo.setIndex(crowns);
  return geo;
}
