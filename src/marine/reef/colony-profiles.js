import { point } from "./colony-math.js";
const { sin, cos, sqrt, exp } = Math;
const golden = 2.399963;
// A profile controls the complete skeleton. Preserve the parent axes and
// folds at distance and spend the near budget on short secondary growth.
export function branching(p) {
  const table = p.height < p.spread * 0.61;
  const crowded = p.arms * p.forks > 100;
  const pointed = p.scientificName === "Seriatopora hystrix";
  // Keep a rounded shoulder on finger-like colonies. A pointed bird's
  // nest twig and a blunt S. caliendrum tip should read differently.
  const taper = pointed
    ? 0.14
    : Math.max(p.taper, p.scientificName.startsWith("Acropora ") ? 0.31 : 0.64);
  function grow(detail, ring, branch) {
    const root = point(0, -0.055, 0);
    const joint = point(0, p.stem, 0);
    branch(
      root,
      joint,
      p.width * 2.1,
      p.width * 1.86,
      0.19,
      0.5,
      [4, 7, 11][detail],
    );
    for (let i = 0; i < p.arms; i++) {
      const phase =
          i * golden + p.spread + 0.19 * sin(i * 7.94 + p.height * 31),
        t = sqrt((i + 0.37) / p.arms);
      const ray = point(cos(phase), 0, sin(phase));
      const tip = ray
        .clone()
        .multiplyScalar(t * p.spread * (1 + 0.089 * cos(i * 3.71)));
      tip.y =
        p.height *
        (1 - p.slope * t + (table ? 0.044 : 0.094) * sin(phase * 1.72));
      const base = joint.clone().addScaledVector(ray, p.width * 0.72);
      const w = p.width * (1 + 0.14 * sin(7 * i));
      const stem = branch(
        base,
        tip,
        w,
        w * taper,
        0.48,
        1.17,
        [3, 4, crowded ? 7 : 8][detail],
        "axial",
      );
      const n = detail === 2 ? p.forks : detail ? Math.ceil(p.forks / 2) : 0;
      for (let j = 0; j < n; j++) {
        const u = 0.93 - 0.69 * ((j * 0.61803 + i * 0.12) % 1);
        const origin = stem ? stem(u) : base.clone().lerp(tip, u);
        const a = phase + golden * j + 0.81 + 0.36 * sin(i * 3.6 + j * 5.7);
        const v = p.twig * (0.74 + 0.24 * cos(a + i));
        const end = origin
          .clone()
          .add(
            point(v * cos(a) * 0.69, v * (1.11 - 0.28 * u), v * sin(a) * 0.69),
          );
        if (table) end.y = tip.y + v;
        const fork = branch(
          origin,
          end,
          w * 0.59,
          w * 0.54 * taper,
          0.66,
          1.45,
          detail === 2 ? (crowded ? 4 : 5) : 3,
          true,
        );
        if (detail === 2 && j % 2 === 0) {
          const split = 0.57 + 0.15 * cos(i + a);
          const node = fork ? fork(split) : origin.clone().lerp(end, split);
          const offset =
            v * (0.38 + 0.15 * cos(a * 4)) * (sin(i + j) > 0 ? 1 : -1);
          branch(
            node,
            end
              .clone()
              .add(
                point(
                  offset * sin(a),
                  (0.09 + 0.23 * sin(a)) * v,
                  -offset * cos(a),
                ),
              ),
            w * 0.37,
            w * (pointed ? 0.048 : 0.22),
            0.82,
            1.68,
            crowded ? 3 : 4,
            true,
          );
        }
      }
    }
  }
  return Object.assign(grow, p, { category: 2 });
}

export function foliose(p) {
  function grow(detail, ring) {
    const n = [11, 23, 52][detail];
    for (let i = 0; i < p.tiers; i++) {
      const az = golden * i,
        height = p.height * (1 - i / (p.tiers + 0.7));
      const shift = i === 0 ? 0 : p.offset * (0.83 + 0.19 * cos(az));
      let last;
      function layer(t, y, light) {
        last = ring(
          n,
          last,
          (a) => {
            const fold = sin(p.waves * a + 0.81 * sin(3 * a + az) + az);
            const gash = Math.max(0, fold) ** 6;
            // Fine crests taper into the bowl. Both faces follow the
            // same tilted ribs all the way to the curled margin.
            const ribs =
              detail === 2 ? sin(16 * a + 2 * fold + 1.7 * t + az) * t * t : 0;
            const u =
              t *
              p.span *
              (i === 0 ? 1 : 0.8 + 0.15 * cos(az * 2)) *
              (1 +
                0.13 * cos(3 * a) +
                0.054 * fold -
                0.21 * gash +
                0.034 * ribs);
            const roll =
              t *
              (p.flute * fold +
                0.048 * sin(3 * a + az) +
                0.017 * t * t * cos(13 * a) +
                0.011 * ribs);
            return [
              cos(az) * shift + u * cos(a),
              height + y + roll + t * t * p.rise,
              sin(az) * shift + u * p.aspect * sin(a),
              light * (1 - 0.21 * gash + 0.08 * fold + 0.19 * ribs),
            ];
          },
          t === 0,
        );
      }
      layer(0.17, -height - 0.069, 0.18);
      if (detail) layer(0.71, -0.036, 0.44);
      layer(1, -0.008, 1.82);
      if (detail === 2) layer(0.971, 0.003, 2.09);
      if (detail) layer(0.89, 0, 1.09);
      if (detail === 2) {
        layer(0.59, 0, 0.94);
        layer(0.32, 0, 0.78);
      }
      layer(0, 0, 0.48);
    }
  }
  return Object.assign(grow, p, { category: 4 });
}

export function massive(p) {
  function grow(detail, ring) {
    for (let i = 0; i < p.heads; i++) {
      const a = i * golden,
        offset = i ? p.offset : 0;
      const w = p.radius * (i ? 0.74 + 0.093 * cos(a) : 1);
      const bands = [3, 6, 14][detail];
      let last;
      for (let j = 0; j <= bands; j++) {
        const t = j / bands;
        const angle = 1.84 * t - 0.27;
        last = ring(
          [7, 14, 36][detail],
          last,
          (q) => {
            const x = w * cos(q) * cos(angle),
              z = w * sin(q) * cos(angle);
            const ridge =
              sin(x * p.ridges + 1.66 * cos(z * 12 + a) + 2.1 * t) +
              0.43 * cos(14 * z - 2 * t);
            const cleft = exp(-10 * ridge * ridge);
            const lift = p.relief * (0.43 * ridge - cleft) * cos(angle);
            const scale = 1 + lift * 2 + 0.053 * sin(5 * q + a);
            return [
              offset * cos(a) + x * scale,
              0.015 + sin(angle) * p.height * (1 - offset * 0.89) + lift,
              offset * sin(a) + z * scale * p.aspect,
              (0.46 + 0.83 * t) * (1 - 0.31 * cleft + 0.121 * ridge),
            ];
          },
          j === bands,
        );
      }
    }
  }
  return Object.assign(grow, p, { category: 8 });
}
