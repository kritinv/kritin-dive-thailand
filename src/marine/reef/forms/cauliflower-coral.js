import { point, forkSides } from "../colony-math.js";

const { cos, sin, sqrt, PI } = Math;
const golden = 2.399963;

// A compact Pocillopora-like bush. Side shoots grow from the bent parent
// axis, while the much smaller verrucae sit on the skin of each shoot.
export function cauliflower(detail, ring) {
  function shoot(start, tip, width, seed, order) {
    const sides = order
      ? [0, 4, order === 1 ? 7 : 6][detail]
      : [5, 5, 9][detail];
    const steps = [1, order ? 3 : 4, order === 2 ? 3 : 5][detail];
    const axis = tip.clone().sub(start).normalize();
    const right = point(cos(seed), 0, sin(seed)).cross(axis).normalize();
    const front = right.clone().cross(axis);
    const bowed = width * (0.34 + 0.18 * sin(seed * 7));
    const tint = 1 + 0.14 * cos(seed * 13);
    function centre(t) {
      return start
        .clone()
        .lerp(tip, t)
        .addScaledVector(right, bowed * sin(PI * t))
        .addScaledVector(front, width * 0.15 * sin(2 * PI * t));
    }
    function girth(t, a) {
      const fluting =
        0.09 * sin(3 * a + seed + 1.7 * t) + 0.055 * cos(5 * a - 3 * t);
      return width * (1 - 0.46 * t + 0.08 * sin(9 * t + seed)) * (1 + fluting);
    }
    const neck = order ? 0.88 : 0.94;
    let last;
    for (let j = 0; j <= steps; j++) {
      const t = (neck * j) / steps;
      const c = centre(t);
      const light =
        tint * ((order ? 0.47 : 0.21) + 0.81 * t + (j === steps ? 0.31 : 0));
      last = ring(sides, last, (a) => {
        const r = girth(t, a) * (j === steps ? 0.78 : 1);
        const v = c
          .clone()
          .addScaledVector(right, r * cos(a))
          .addScaledVector(front, r * sin(a) * 0.88);
        return [v.x, v.y, v.z, light];
      });
    }
    ring(sides, last, () => [tip.x, tip.y, tip.z, 1.82 * tint], true);

    // Short, staggered and unequal warts with shaded seams and blunt caps.
    // Bury each base inside the branch even between adjacent ring samples.
    const count = detail === 2 ? [10, 5, 2][order] : 0;
    for (let j = 0; j < count; j++) {
      const a = seed * 9 + j * golden;
      const t = 0.34 + (0.55 * (j + 0.26 * sin(a * 3))) / count;
      const radial = right
        .clone()
        .multiplyScalar(cos(a))
        .addScaledVector(front, sin(a));
      const tangent = radial.clone().cross(axis);
      const r = girth(t, a);
      const size = width * (0.22 + 0.08 * cos(7.21 * a));
      const root = centre(t).addScaledVector(radial, r * 0.56);
      const crown = centre(t)
        .addScaledVector(radial, r + size * 0.49)
        .addScaledVector(axis, size * (0.65 + 0.39 * sin(3 * a)));
      const shade = tint * (0.67 + 0.79 * t);
      function knob(c, radius, light, prev) {
        return ring(5, prev, (b) => {
          const v = c
            .clone()
            .addScaledVector(tangent, radius * cos(b))
            .addScaledVector(axis, radius * 1.17 * sin(b));
          return [v.x, v.y, v.z, light];
        });
      }
      const base = knob(root, size * 1.33, shade * 0.38);
      const lip = knob(crown, size * 0.72, shade, base);
      crown.addScaledVector(radial, size * 0.46);
      ring(5, lip, () => [crown.x, crown.y, crown.z, shade * 1.34], true);
    }
    return centre;
  }

  for (let i = 0; i < 9; i++) {
    const a = i * golden;
    const ray = point(cos(a), 0, sin(a));
    const side = point(-sin(a), 0, cos(a));
    const r = 0.219 * sqrt(((i * 5) % 9) / 8);
    const base = ray.clone().multiplyScalar(r * 0.38);
    base.y = -0.033;
    const tip = ray.clone().multiplyScalar(r);
    tip.y = 0.338 - 0.44 * r + 0.011 * cos(3 * i);
    const width = (detail ? 0.063 : 0.082) * (1 + 0.09 * sin(a * 7));
    const stem = shoot(base, tip, width, a, 0);
    if (!detail) continue;
    for (const sign of forkSides) {
      const end = tip
        .clone()
        .addScaledVector(side, (0.071 + 0.01 * cos(i)) * sign)
        .addScaledVector(ray, 0.019 + 0.015 * sin(a));
      end.y += 0.018 * sign - 0.036;
      const twig = shoot(
        stem(0.35 + 0.11 * sign),
        end,
        width * 0.61,
        a + sign,
        1,
      );
      if (detail !== 2) continue;
      const split = end
        .clone()
        .addScaledVector(ray, 0.038)
        .addScaledVector(side, -sign * 0.016);
      split.y += 0.023;
      shoot(twig(0.54), split, width * 0.37, a + 3 * sign, 2);
    }
  }
}
