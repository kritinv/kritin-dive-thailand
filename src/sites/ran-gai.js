import * as T from "three";
import { generator } from "../environment/terrain.js";

// The approximate depth band comes from the Thai Scuba gallery. Bearings,
// scale and the branches connecting these openings are game geometry.
const { sin, cos, abs, min, max, sqrt } = Math;
const smooth = (a, b, r) => min(a, b) - max(r - abs(a - b), 0) ** 2 / (4 * r);
const norm = (x, y, z) => sqrt(x * x + y * y + z * z);
function passage(a, b, r) {
  const [x0, y0, z0] = a,
    dx = b[0] - x0,
    dy = b[1] - y0,
    dz = b[2] - z0;
  const inv = 1 / (dx * dx + dy * dy + dz * dz);
  return (x, y, z) => {
    x -= x0;
    y -= y0;
    z -= z0;
    const t = min(1, max(0, (dx * x + dy * y + dz * z) * inv));
    return norm(x - dx * t, y - dy * t, z - dz * t) - r;
  };
}
const tunnels = [
  passage([0, -19.9, 17], [0, -19, 7], 2.42),
  passage([0, -19, 7], [0, -16.5, 0.6], 2.9),
  passage([0, -16.6, -1], [1.4, -13, -8], 2.2),
  passage([1.4, -13, -8], [2, -9.8, -15], 1.73),
  passage([1.2, -16.4, 0], [8, -13, -2.6], 1.85),
  passage([8, -13, -2.6], [15, -10, -6], 1.75),
  // The operator names a separate Light Cave stop. Its bearing, scale and
  // connection to the eastern gallery are inferred. See docs/chumphon.md.
  passage([8, -12.7, -2.6], [8.85, -6, -3.5], 1.29),
  passage([9.4, -12.7, -2.15], [10.25, -6, -2.62], 0.52),
  passage([-2, -16, 2], [-6, -13.9, 5.2], 1.72),
  passage([-6, -14, 5.2], [-6.9, -6, 6], 1.36),
  passage([4, -16, 2.3], [6.5, -7, 4.4], 0.69),
  passage([-3, -16, -1.8], [-5.6, -6.7, -5.9], 0.91),
];

// A pair of offsets from the median joint and a narrowing, asymmetric
// lip make the distinctive silhouette visible only from below the skylight.
function skylight(x, y, z) {
  const a = abs((x + 0.14 * z + 0.09 * sin(z * 1.9)) / 6.38);
  const b = 0.54 + (z + 0.039 * x * x) / 5.36;
  const edge =
    a + b > 1
      ? sqrt((a - 0.25) ** 2 + (b - 0.75) ** 2) - 0.35355
      : b + a > 0
        ? (a - b) * 0.7071
        : sqrt(a * a + b * b);
  const lip = 6.1 * edge - 0.08 - min(3.5, 0.33 * (y + 10.55) ** 2);
  return max(lip, -y - 15.18);
}
function field(x, y, z) {
  // The western buttress overlaps the island face. The undercut shelf
  // connects the roof to it without filling the cave from a height map.
  let shell = (norm((x + 2) / 14.4, (y + 19.1) / 10.8, z / 13.4) - 1) * 10;
  shell = smooth(
    shell,
    (norm((x + 10) / 8.8, (y + 16) / 10.8, (z + 2) / 11.3) - 1) * 8,
    2,
  );
  shell = smooth(
    shell,
    (norm((x - 6.4) / 5, (y + 16) / 7.4, (z - 6.8) / 5.8) - 1) * 5,
    1.1,
  );
  shell = smooth(
    shell,
    (norm((x - 3.7) / 6, (y + 19) / 10.4, (z + 7.3) / 6.5) - 1) * 6,
    0.9,
  );
  // A separate vault keeps the school under a shaft of daylight, clear
  // of the sightline through the heart. Retain a side opening to blue water.
  if (x > 1 && z < 5) {
    const east = norm((x - 8.4) / 5.7, (y + 13.5) / 6.3, (z + 2.75) / 5.4);
    shell = smooth(shell, (east - 1) * 5, 1.15);
  }
  if (shell > 1.35) return shell;
  let opening = (norm(x / 5.32, (y + 16.85) / 4.5, z / 5.98) - 1) * 4.5;
  const vault = norm((x - 8.3) / 3.72, (y + 12.7) / 3, (z + 2.7) / 3.13);
  opening = smooth(opening, (vault - 1) * 3, 0.67);
  for (const cut of tunnels) opening = smooth(opening, cut(x, y, z), 0.89);
  opening = smooth(opening, skylight(x, y, z), 0.74);
  const rock = -smooth(-shell, opening, 0.68);
  if (abs(rock) > 1.4) return rock;
  const seam = sin(1.8 * y + 0.73 * x - 0.37 * z + sin(1.3 * x + z));
  const beds =
    0.31 * sin(x * 1.23 - y * 0.7) * sin(z * 1.45 + 0.55 * y) + 0.22 * seam;
  const chips =
    0.115 * sin(3.72 * x + z) * cos(3.3 * y - 0.85 * x) +
    0.085 * sin(5.12 * z + 2.3 * y) * cos(x * 3.52 - y * 2.1);
  const joint = 0.44 * max(0, 1 - abs(seam) * 3.7) ** 2;
  const scale =
    0.76 + 0.24 * min(1, abs(y + 10.5) * 0.24 + max(0, abs(x) - 3.4));
  // Undercuts run along bedding planes. Make breaks in the ledges so
  // the profile never forms a regular stack of horizontal rings.
  const bed = y + 0.18 * x - 0.08 * z + 0.14 * sin(1.3 * x - 0.52 * z);
  const shelf =
    0.24 * Math.tanh(5.3 * sin(3.7 * bed)) * max(0, sin(0.8 * x + z * 0.7));
  const pockets =
    0.27 * max(0, cos(2.83 * y + z) * sin(3.8 * x + 2.14 * z)) ** 3;
  return rock + scale * (beds + chips + joint + shelf + pockets);
}

// Surface nets share one vertex per intersected cell. Triangle collision
// uses this same mesh, including the diveable shafts and smaller light holes.
export function limestone() {
  const h = 0.265,
    nx = 126,
    ny = 80,
    nz = 116,
    stride = nx * ny;
  const indices = [],
    points = [],
    uv = [];
  const size = stride * nz;
  const value = new Float32Array(size),
    vertex = new Int32Array(size);
  const steps = [1, nx, stride];
  const offsets = [
    0,
    1,
    nx,
    nx + 1,
    stride,
    stride + 1,
    stride + nx,
    stride + nx + 1,
  ];
  const edges = [];
  for (let a = 0; a < 8; a++)
    for (let b = 1; b <= 4; b *= 2) if (!(a & b)) edges.push([a, a + b]);
  for (let k = 0, v = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++, v++)
        value[v] = field(i * h - 17, j * h - 24.96, k * h - 15.45);
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const q = i + j * nx + k * stride,
          inside = value[q] < 0;
        let intersection = false;
        for (let c = 1; c < 8; c++)
          if (value[q + offsets[c]] < 0 !== inside) {
            intersection = true;
            break;
          }
        if (!intersection) continue;
        let x = 0,
          y = 0,
          z = 0,
          n = 0;
        for (const [a, b] of edges) {
          const va = value[q + offsets[a]],
            vb = value[q + offsets[b]];
          if (va < 0 === vb < 0) continue;
          const t = va / (va - vb);
          x += (a & 1) + (b - a === 1 ? t : 0);
          y += ((a >> 1) & 1) + (b - a === 2 ? t : 0);
          z += (a >> 2) + (b - a === 4 ? t : 0);
          n++;
        }
        x = (i + x / n) * h - 17;
        y = (j + y / n) * h - 24.96;
        z = (k + z / n) * h - 15.45;
        vertex[q] = points.length / 3;
        points.push(x, y, z);
        uv.push(0.18 * (x + z * 0.68), 0.19 * (y - 0.42 * z));
        for (let axis = 0; axis < 3; axis++) {
          if (value[q + steps[axis]] < 0 === inside) continue;
          if (
            (i === 0 && axis !== 0) ||
            (j === 0 && axis !== 1) ||
            (k === 0 && axis !== 2)
          )
            continue;
          const u = steps[(axis + 1) % 3],
            v = steps[(axis + 2) % 3];
          const a = vertex[q],
            b = vertex[q - u],
            c = vertex[q - v - u],
            d = vertex[q - v];
          if (inside) indices.push(a, b, c, a, c, d);
          else indices.push(a, c, b, a, d, c);
        }
      }
  const rock = new T.BufferGeometry();
  rock.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  rock.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  rock.setIndex(indices);
  rock.computeVertexNormals();
  return rock;
}

export function ranGai(ctx, { fan, sponge, plateCoral }) {
  const rock = limestone();
  ctx.solid.add(rock, (c, x, y, z, ny) => {
    const rim = T.MathUtils.smoothstep(
      Math.max(Math.hypot(x, z), y + 18),
      4,
      12,
    );
    const warm = sin(x * 3.75 + z) * sin(y * 4.23 + z * 0.6);
    c.set(warm > 0.28 ? 0xb45f46 : ny > 0.46 ? 0xbca67c : 0x948782);
    c.multiplyScalar((0.23 + 0.84 * rim) * (0.79 + 0.22 * warm));
  });
  const random = generator(7426),
    p = new T.Vector3(),
    normal = new T.Vector3();
  const { position, normal: normals } = rock.attributes;
  const reef = { decor: ctx.decor, random };
  const yellow = [0xffb014, 0xffcf28, 0xffaf24, 0xf97e13, 0xe89619];
  const crust = [0x9d2336, 0xc94315, 0x9c2843, 0x811f3c, 0xee6524];
  // A low, broad sponge forms a common base under the protruding cups.
  // Offset lobes, pores and a darkened foot break up its outline.
  const mound = new T.SphereGeometry(1, 12, 8);
  const lobe = mound.attributes.position;
  for (let j = 0; j < lobe.count; j++) {
    const x = lobe.getX(j),
      y = lobe.getY(j),
      z = lobe.getZ(j);
    const radial =
      1 +
      0.094 * sin(6 * z - 2 * x) * cos(4 * x + z) +
      0.058 * cos(9 * x - 3 * z);
    lobe.setXYZ(j, x * radial, y * radial, z * radial);
  }
  mound.computeVertexNormals();
  const up = new T.Vector3(0, 1, 0),
    rotation = new T.Quaternion(),
    mat = new T.Matrix4();
  const base = new T.Vector3(),
    scale = new T.Vector3(),
    axis = new T.Vector3();
  // A fluted rim catches light. The inner septa taper towards the
  // mouth, giving the cups a dark centre without black painted circles.
  function chalice(segments, phase) {
    const profile = [
      [0.4, 0],
      [0.53, 0.44],
      [0.56, 0.82],
      [0.52, 0.98],
      [0.4, 1],
      [0.29, 0.79],
      [0.13, 0.62],
      [0, 0.6],
    ];
    const form = new T.LatheGeometry(
      profile.map(([r, h]) => new T.Vector2(r, h)),
      segments,
    );
    const points = form.attributes.position;
    for (let j = 0; j < points.count; j++) {
      const h = points.getY(j),
        angle = (2 * Math.PI * Math.floor(j / profile.length)) / segments;
      const fluting =
        (j % profile.length > 3 ? 0.185 : 0.047) * cos((angle * segments) / 2);
      const width =
        1 +
        fluting +
        0.09 * sin(3 * angle + phase) +
        0.074 * sin(2 * angle - phase);
      const edge =
        h *
        (1 + 0.07 * sin(3 * angle + phase) + 0.045 * cos(2 * angle - phase));
      points.setXYZ(
        j,
        points.getX(j) * width + 0.15 * h * h,
        edge,
        points.getZ(j) * width,
      );
    }
    form.computeVertexNormals();
    return form;
  }
  const cups = [chalice(10, 0), chalice(16, 1.7), chalice(16, 3.4)];
  const sample = new T.Color();
  for (let i = 0; i < position.count; ++i) {
    p.fromBufferAttribute(position, i);
    if (p.y < -20.3 || p.x < -10 || (Math.abs(p.x) < 3 && Math.abs(p.z) < 2.7))
      continue;
    normal.fromBufferAttribute(normals, i);
    const outer = Math.hypot(p.x, p.z) > 8;
    const lit = outer || p.y > -11.2;
    const wall =
      p.z > 9.7 &&
      p.x > 2 &&
      p.x < 9.5 &&
      p.y > -17 &&
      p.y < -11 &&
      normal.z > 0.14;
    const odds = random();
    if (wall && odds > 0.69 && normal.z > 0) {
      const color = crust[Math.floor(random() * crust.length)];
      const radius = 0.046 + random() ** 2 * 0.116;
      rotation.setFromUnitVectors(up, normal);
      base.copy(p).addScaledVector(normal, -0.019);
      mat.compose(
        base,
        rotation,
        scale.set(
          radius,
          radius * (0.24 + 0.22 * random()),
          radius * (0.55 + 0.77 * random()),
        ),
      );
      ctx.decor.add(mound.clone().applyMatrix4(mat), (c, x, y, z) => {
        const t =
          ((x - p.x) * normal.x + (z - p.z) * normal.z + (y - p.y) * normal.y) /
          scale.y;
        const mottle = 0.5 + 0.5 * sin(85 * x + 43 * z) * sin(33 * y - 70 * z);
        c.set(color).multiplyScalar(
          (0.14 + 1.86 * T.MathUtils.smoothstep(t, 0.03, 0.9)) *
            (0.48 + mottle),
        );
        c.g += 0.072 * mottle * mottle;
      });
    }
    if (odds < (wall ? 0.104 : lit ? 0.0018 : 0.0012)) {
      const size = 0.036 + 0.057 * random(),
        count = 3 + Math.floor(random() * 7);
      const tint = yellow[Math.floor(random() * yellow.length)];
      for (let k = 0; k < count; k++) {
        const phi = k * 2.4;
        const a = sin(phi) * sqrt(k),
          b = cos(phi) * sqrt(k);
        const r = size * (0.58 + 0.42 * random());
        rotation.setFromUnitVectors(up, normal);
        base
          .set(r * a, -r * 0.46, r * b)
          .applyQuaternion(rotation)
          .add(p);
        axis
          .set(0.13 * a, 1, 0.13 * b)
          .applyQuaternion(rotation)
          .normalize();
        rotation.setFromUnitVectors(up, axis);
        mat.compose(
          base,
          rotation,
          scale.set(
            r,
            r * (1.03 + random() * 0.69),
            r * (0.69 + 0.49 * random()),
          ),
        );
        const cup = cups[wall ? 1 + (k % 2) : 0];
        ctx.decor.add(cup.clone().applyMatrix4(mat), (c, x, y, z) => {
          const h =
            (x - base.x) * axis.x +
            (y - base.y) * axis.y +
            (z - base.z) * axis.z;
          const lip = T.MathUtils.smoothstep(h / scale.y, 0.62, 0.965);
          const stripe = sin(x * 281 + y * 172 - z * 97);
          c.copy(sample.set(tint)).multiplyScalar(
            (0.22 + 1.51 * lip) * (1 + 0.23 * stripe),
          );
          c.r *= 1.6;
          c.g *= 0.71 + 0.22 * lip;
          c.b += 0.058 * lip;
        });
      }
    } else if (odds > 0.993 && lit && normal.y > 0.26) {
      if (i % 7 === 0)
        fan(reef, p, 0.4 + random() * 0.58, random() * Math.PI, 0.18);
      else if (i % 3 === 0) sponge(reef, p, 0.19 + 0.24 * random());
      else plateCoral(reef, p, 0.16 + 0.39 * random());
    }
  }
}
