import { BufferGeometry, Float32BufferAttribute, Vector3 } from "three";

// A closed sweep through the bore, out over the front lip, around the
// outer rock and back across the rear face. Both edges share normals
// with the throat. The same triangles support the coral and collision.
// Dimensions and wear are artistic estimates. See docs/granite.md.
export function elephantWindow() {
  const sides = 128;
  const vertices = [],
    uv = [],
    faces = [];
  const rings = [];
  function ring(radius, depth) {
    rings.push([radius, depth]);
  }
  for (let j = 0; j <= 18; j++) ring(1.77, -1.44 + j * 0.16);
  function mouth(sign) {
    for (let i = 1; i <= 6; i++) {
      const a = (i * Math.PI) / 12;
      ring(1.77 + 0.52 * (1 - Math.cos(a)), sign * (1.44 + 0.52 * Math.sin(a)));
    }
    for (let i = 1; i <= 11; i++)
      ring(2.29 + i * 0.25, sign * (1.96 - 0.002 * i * i));
  }
  mouth(1);
  ring(5.2, 1.37);
  ring(5.24, 0);
  ring(5.2, -1.37);
  const back = rings.length;
  mouth(-1);
  rings.push(...rings.splice(back).reverse());
  for (const [j, [r, z]] of rings.entries()) {
    for (let i = 0; i < sides; i++) {
      const t = (i * 2 * Math.PI) / sides;
      const wave =
        0.12 * Math.cos(3 * t + 0.41 * z) + 0.077 * Math.cos(5 * t - 0.53 * z);
      const low =
        0.063 * Math.sin(9 * t + 2 * r + z) * Math.cos(4 * z - 1.8 * r);
      const channel = Math.cos(8 * t + 0.21 * z + 0.3 * r);
      const notch =
        0.15 *
        Math.max(0, channel) ** 8 *
        (0.59 + 0.41 * Math.sin(3 * t + 0.94 * z));
      const chip =
        0.045 * Math.sin(21 * t + 3 * z) * Math.cos(14 * t + 6 * r - 4 * z);
      const radius = r + wave + low + notch + chip;
      const face =
        z +
        0.25 * Math.sin(3 * t + 0.29 * r) +
        0.16 * Math.sin(4 * t + 1.24 * r) +
        Math.sign(z) * Math.min(1, Math.abs(z)) * (0.63 * low - notch + chip);
      vertices.push(radius * Math.cos(t), -18 - radius * Math.sin(t), 1 + face);
      uv.push(i / 24, j / 9);
      const k = j * sides,
        next = ((j + 1) % rings.length) * sides,
        b = (i + 1) % sides;
      faces.push(k + i, k + b, next + i, k + b, next + b, next + i);
    }
  }
  const geometry = new BufferGeometry();
  const positions = new Float32BufferAttribute(vertices, 3);
  geometry.setAttribute("position", positions);
  geometry.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  // A root on either face is sampled barycentrically, including where
  // an undercut or a warped edge would put a flat anchor in mid-water.
  function anchor(angle, front, distance) {
    const a = (angle * sides) / (2 * Math.PI);
    const i = Math.floor(a) % sides,
      b = (i + 1) % sides;
    const row = front ? 21 + distance * 7 : rings.length - 3 - distance * 7;
    const k = Math.floor(row) * sides;
    const u = a - Math.floor(a),
      v = row - Math.floor(row);
    const vertices =
      u + v <= 1
        ? [k + i, k + b, k + sides + i]
        : [k + sides + b, k + sides + i, k + b];
    const weights = u + v <= 1 ? [1 - u - v, u, v] : [u + v - 1, 1 - u, 1 - v];
    const p = new Vector3(),
      n = new Vector3(),
      tmp = new Vector3();
    for (let j = 0; j < 3; j++) {
      p.addScaledVector(
        tmp.fromBufferAttribute(positions, vertices[j]),
        weights[j],
      );
      n.addScaledVector(
        tmp.fromBufferAttribute(geometry.attributes.normal, vertices[j]),
        weights[j],
      );
    }
    n.normalize();
    return { p: p.addScaledVector(n, -0.023), n };
  }
  return { geometry, anchor };
}
