import * as T from "three";
import { generator } from "../../environment/terrain.js";
const vec = (x, y, z) => new T.Vector3(x, y, z);
const tau = 2 * Math.PI;
// Each animal is modelled at a unit body length. A single indexed mesh
// combines its separate anatomical parts, with per-vertex motion weights.
export function anatomy(build) {
  const points = [],
    colors = [],
    indices = [],
    motion = [];
  const paint = new T.Color();
  function surface(rows, columns, sample, wrap = true) {
    const start = motion.length;
    const stride = wrap ? columns : columns + 1;
    for (let i = 0; i <= rows; i++) {
      for (let j = 0; j < stride; j++) {
        const [x, y, z, color, shade = 1, flex = 0] = sample(
          i / rows,
          j / columns,
        );
        points.push(x, y, z);
        paint.set(color).multiplyScalar(shade).toArray(colors, colors.length);
        motion.push(flex);
        if (!i || j === columns) continue;
        const a = start + stride * i + j,
          b = a + ((j + 1) % stride) - j;
        indices.push(a - stride, a, b, b, b - stride, a - stride);
      }
    }
  }
  function bulb(x, y, z, a, b, c, color, n = 8) {
    surface(Math.max(4, n / 2), n, (u, v) => {
      const h = 2 * u - 1,
        r = Math.sqrt(1 - h * h);
      const shade = 0.72 + 0.25 * h;
      return [
        x + a * r * Math.cos(v * tau),
        y + b * h,
        z + c * r * Math.sin(v * tau),
        typeof color === "function" ? color(h) : color,
        shade,
      ];
    });
  }
  function tube(path, radius, color, n = 10, m = 7, sway = 0) {
    const curve = new T.CatmullRomCurve3(path.map((p) => vec(...p)));
    const frames = curve.computeFrenetFrames(n, false);
    const centers = curve.getSpacedPoints(n);
    surface(n, m, (u, v) => {
      const i = Math.round(u * n),
        r = typeof radius === "function" ? radius(u) : radius;
      const p = centers[i]
        .clone()
        .addScaledVector(frames.normals[i], r * Math.sin(tau * v))
        .addScaledVector(frames.binormals[i], r * Math.cos(tau * v));
      return [
        p.x,
        p.y,
        p.z,
        typeof color === "function" ? color(u, v) : color,
        1,
        sway * u * u,
      ];
    });
  }
  build({ surface, bulb, tube }, generator(351));
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geometry.setAttribute("flex", new T.Float32BufferAttribute(motion, 1));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
