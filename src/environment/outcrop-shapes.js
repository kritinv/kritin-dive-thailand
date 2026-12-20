import { BufferGeometry, Color, Float32BufferAttribute } from "three";
import { reefKnuckle } from "./reef-knuckle.js";
import { generator } from "./terrain.js";

// Local +Y is out of the rock. Separate the broad, undercut silhouettes
// from the much smaller organisms so only the latter need a short draw range.
export function outcropShape(form, bed, detail, coarse = false) {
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
    kind = 0,
    lean = 0,
  ) {
    const start = tissue.length,
      phase = random() * circle;
    const tilt = random() * 0.42 - 0.21;
    for (let row = 0; row < profile.length; row++) {
      const [height, radius, shade] = profile[row];
      if (!radius) {
        // Use a single shared apex so the fan has a continuous normal.
        const tip = tissue.length;
        positions.push(
          x + rx * lean * height,
          y + ry * height,
          z + rz * tilt * height,
        );
        colors.push(pigment.r * shade, pigment.g * shade, pigment.b * shade);
        tissue.push(kind);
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
        const h =
          height +
          roughness *
            radius *
            (0.096 * seam + 0.155 * (random() - 0.5) + tilt * u);
        positions.push(
          x + rx * (u + lean * h),
          row === 0 ? Math.min(-0.035, y + ry * h) : y + ry * h,
          z + rz * (v + tilt * h),
        );
        color
          .copy(pigment)
          .multiplyScalar(
            shade * (0.77 + 0.4 * random()) * (1 + 0.18 * roughness * seam),
          );
        colors.push(color.r, color.g, color.b);
        tissue.push(kind);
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
      const tip = tissue.length - 1;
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
    [-1.6, 0.48, 0.018],
    [-0.32, 0.78, 0.079],
    [0.06, 0.96, 0.33],
    [0.51, 1, 0.72],
    [0.82, 0.77, 1],
    [0.97, 0.42, 1.21],
    [1, 0, 1.1],
  ];
  const cup = [
    [-1.18, 0.74, 0.08],
    [0.52, 1, 0.68],
    [0.91, 0.9, 1.08],
    [1, 0.65, 1.8],
    [0.77, 0.45, 0.36],
    [0.12, 0, 0.026],
  ];
  const height = 0.25 + random() * 0.17;
  // Keep a distinct, largely exposed granite morphology. Other variants
  // support ochre mounds, sprawling rust crust and colonies of pale cups.
  const bare = form === 0 || form === 1;
  const dome = form === 2 || form === 3;
  const warm = [0xab905d, 0x90784b, 0xb46430, 0x834036];
  const colony = new Color(bare ? bed.stone : warm[form - 2]);
  if (!bare)
    colony.lerp(new Color(dome ? bed.stone : bed.crust), dome ? 0.18 : 0.38);
  const a0 = form * 1.54;
  for (let i = 0; i < 9; i++) {
    const a = a0 + i * 2.4,
      r = 0.076 * Math.sqrt(i);
    const radius = (0.043 + 0.086 * random()) * (dome ? 1.14 : 0.89);
    const y = height * (0.73 - (0.29 * i) / 9);
    build(
      0.05 + 1.38 * r * Math.cos(a),
      y,
      r * Math.sin(a),
      radius * 1.07,
      radius * (dome ? 1.38 : 0.85),
      radius,
      lobe,
      11,
      bare ? stone : colony,
      dome ? 0.28 : 0.96,
      dome ? 1 : 0,
      0.23,
    );
  }
  if (!coarse)
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4 + form,
        radius = 0.046 + random() * 0.093;
      build(
        0.41 * Math.cos(a),
        0.07 + random() * 0.064,
        0.26 * Math.sin(a),
        radius * 1.33,
        radius,
        radius,
        lobe,
        6,
        i % 3 ? crust : stone,
        1.18,
      );
    }
  if (!bare && !coarse) {
    const ivory = new Color(form === 4 ? 0xf9b446 : 0xe1d1ac);
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4,
        r = 0.045 * Math.sqrt(i);
      const radius = 0.01 + 0.019 * random();
      const u = 0.175 * Math.cos(a0) + r * Math.cos(a),
        v = 0.086 * Math.sin(a0) + r * Math.sin(a);
      build(
        u,
        height * 0.84 - 0.015,
        v,
        radius,
        radius * (2.52 + random()),
        radius,
        cup,
        7,
        ivory,
        0.34,
        0,
        (random() - 0.5) * 0.98,
      );
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new Float32BufferAttribute(colors, 3));
  geo.setAttribute("honeycomb", new Float32BufferAttribute(tissue, 1));
  geo.setIndex(faces);
  geo.computeVertexNormals();
  if (coarse) geo.setIndex(crowns);
  return geo;
}
