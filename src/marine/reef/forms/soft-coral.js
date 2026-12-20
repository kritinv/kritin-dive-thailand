import { up, point } from "../colony-math.js";

const { sin, cos, sqrt } = Math;

// The paired pinnacles both support Dendronephthya. The branch angles and
// spread below are visual variations, not measurements of different species.
// https://sharkrayareas.org/portfolio-item/hin-muang-hin-daeng-isra/
// Tree, bunch and umbrella forms, with groups carried on terminal twigs.
// https://www.vliz.be/imisdocs/publications/376279.pdf#page=102
// Sprays represent clusters rather than life-size individual polyps.
export function softCoral(detail, ring, branch, siteIndex = -1) {
  // colonyMesh supplies a strand builder in the fourth slot on a direct call.
  const site = Number.isInteger(siteIndex) ? siteIndex : -1;
  const seed = (site + 3) * 2.1467;
  const fluffy = site === 0;
  const tree = site === 4;
  const spreading = site === 5;
  const tiers = fluffy || spreading ? 9 : tree ? 7 : 8;
  const trunkHeight = fluffy
    ? 0.47
    : tree
      ? 0.68
      : spreading
        ? 0.58
        : 0.54 + 0.07 * sin(seed);
  const width = fluffy
    ? 0.37
    : tree
      ? 0.28
      : spreading
        ? 0.435
        : 0.335 + 0.05 * cos(seed);
  const fullness = fluffy ? 1.14 : tree ? 0.81 : spreading ? 1.05 : 0.96;
  const lean = point(0.107 * sin(seed), 0, 0.078 * cos(seed));

  // Fit the forks to the same curved centreline at every detail level.
  function along(base, axis, bow, t) {
    return base
      .clone()
      .addScaledVector(axis, t)
      .addScaledVector(bow, 4 * t * (1 - t));
  }

  // Fractions follow a bent axis. Turning each cross section with the
  // tangent gives inflated elbows and continuous fluting on the stalk.
  function shoot(base, axis, bow, sides, sections, phase) {
    const right = axis.clone().cross(bow).normalize();
    const tangent = axis.clone();
    const front = point(0, 0, 0);
    let last;
    for (const [t, radius, shade] of sections) {
      const centre = along(base, axis, bow, t);
      tangent
        .copy(axis)
        .addScaledVector(bow, 4 - 8 * t)
        .normalize();
      front.crossVectors(right, tangent);
      last = ring(
        sides,
        last,
        (angle) => {
          const a = angle + phase + 0.29 * t;
          const fold = sin(5 * a + phase) * cos(t * 2.5 + phase);
          const r = radius * (1 + 0.106 * fold + 0.077 * sin(3 * a + t));
          const p = centre
            .clone()
            .addScaledVector(right, r * cos(a))
            .addScaledVector(front, r * sin(a));
          return [p.x, p.y, p.z, shade * (1 + 0.126 * fold)];
        },
        radius === 0,
      );
    }
  }

  const foot = point(0, -0.07, 0);
  const trunk = lean.clone().addScaledVector(up, trunkHeight + 0.07);
  const bow = point(0.043 * cos(seed), 0, 0.035 * sin(seed));
  const baseWidth = tree ? 0.081 : fluffy ? 0.116 : 0.103;
  const sections = [[0, baseWidth * 1.25, 0.22]];
  if (detail === 2) sections.push([0.15, baseWidth * 0.93, 0.51]);
  if (detail) sections.push([0.28, baseWidth, 0.66]);
  if (detail === 2)
    sections.push(
      [0.51, baseWidth * 1.08, 0.8],
      [0.66, baseWidth * 0.86, 0.89],
    );
  sections.push([0.79, 0.074, 0.91], [1, 0.043, 1.08], [1.065, 0, 1.17]);
  shoot(foot, trunk, bow, [4, 7, 14][detail], sections, seed);

  // Cupped crowns face away from the fork. Each carries
  // a radial map of the eight pinnate tentacles. Their stems overlap
  // at the joint, so we can spend those hidden end faces on the rim.
  function cluster(root, direction, width, phase) {
    const cap = root.clone().addScaledVector(direction, width);
    branch(root, cap, 0.016 * fullness, 0.013 * fullness, 1.18, 1.48, 4);
    const side = direction.clone().cross(up).normalize();
    const front = side.clone().cross(direction);
    const buds = sin(phase * 5) < -0.68 ? 2 : sin(phase * 5) > 0.68 ? 4 : 3;
    const open = sin(phase * 3.9) > 0.12 ? 3 : 2;
    for (let i = 0; i < buds; i++) {
      const a = phase + i * 2.39996;
      const angle = i ? 0.89 + 0.27 * sin(a * 3.5) : 0.27;
      const stem = direction
        .clone()
        .multiplyScalar(cos(angle))
        .addScaledVector(side, sin(angle) * cos(a))
        .addScaledVector(front, sin(angle) * sin(a));
      const r = fullness * ((fluffy ? 0.015 : 0.012) + 0.0032 * cos(2.1 * a));
      const bud = cap
        .clone()
        .addScaledVector(stem, r * (2.43 + 0.51 * sin(a * 4)));
      branch(
        cap,
        bud,
        0.012 * fullness,
        r * 0.94,
        1.18,
        1.74,
        i < 2 ? 4 : 3,
        i >= open,
      );
      if (i >= open) continue;
      const right = stem.clone().cross(direction).normalize();
      const face = right.clone().cross(stem);
      const sides = i ? 8 : 16;
      const rim = ring(sides, undefined, (q) => {
        const tip = (1 + cos(8 * q)) / 2;
        const radius = r * (1.88 + 0.53 * tip + 0.43 * sin(3 * q + a));
        const p = bud
          .clone()
          .addScaledVector(right, cos(q) * radius)
          .addScaledVector(face, sin(q) * radius)
          .addScaledVector(stem, r * (0.8 + 0.8 * tip + 0.58 * sin(2 * q + a)));
        return [
          p.x,
          p.y,
          p.z,
          1.58 + 0.78 * tip,
          0.5 + 0.5 * cos(q),
          0.5 + 0.5 * sin(q),
        ];
      });
      ring(sides, rim, () => [bud.x, bud.y, bud.z, 1.51, 0.5, 0.5], true);
    }
  }

  for (let i = 0; i < tiers; i++) {
    const u = i / (tiers - 1);
    const a = seed + i * 2.39996 + 0.23 * sin(i * 7.6);
    const t = (fluffy ? 0.19 : 0.31) + (fluffy ? 0.79 : 0.67) * u;
    const joint = along(foot, trunk, bow, t);
    const reach =
      width * (0.12 + 0.91 * sqrt(1 - u)) * (1 + 0.12 * sin(2.1 * a));
    const rise =
      (tree ? 0.242 : 0.192) +
      0.038 * cos(5.7 * a) +
      (fluffy ? 0.08 * (1 - u) : 0);
    const axis = point(reach * cos(a), rise, reach * sin(a));
    const sweep = 0.045 * sin(a * 3.7);
    const curve = point(
      -sweep * sin(a),
      -0.044 + 0.022 * u + 0.016 * cos(3 * a),
      sweep * cos(a),
    );

    const envelope = [];
    if (detail) {
      const stem = [[0, 0.055, 0.45]];
      if (detail === 2) stem.push([0.27, 0.048, 0.73]);
      stem.push([0.48, 0.042, 0.94]);
      if (detail === 2) stem.push([0.76, 0.035, 1.01]);
      stem.push([1, 0.025 * fullness, 1.09], [1.07, 0, 1.18]);
      shoot(joint, axis, curve, detail === 2 ? 7 : 5, stem, a);
    }
    // Stagger the side forks down the parent, leaving channels between
    // them. Hold the end branches closer together on the bushier form.
    const bouquets = tree ? 4 : 5;
    for (let j = 0; j < bouquets; j++) {
      const b = a + 2.4 * j + 0.26 * sin(j + a);
      const node = 1 - j * (fluffy ? 0.058 : 0.098) * (1 + 0.17 * sin(2 * b));
      const root = along(joint, axis, curve, node);
      const span = j ? (0.091 + 0.037 * sin(b * 3)) * fullness : 0.012;
      const sprig = point(
        span * cos(b) + (1.21 - node) * axis.x,
        (j ? 0.083 + 0.045 * cos(1.7 * b) : 0.128) + (1 - node) * rise * 0.52,
        span * sin(b) + (1.21 - node) * axis.z,
      );
      const tip = root.clone().add(sprig);
      if (!detail) {
        envelope.push(tip);
        continue;
      }
      const arch = point(
        0.022 * cos(b),
        -0.031 + 0.013 * cos(2 * b),
        0.019 * sin(b),
      );
      const normal = sprig.clone().addScaledVector(up, 0.069).normalize();
      const side = normal.clone().cross(up).normalize();
      const front = side.clone().cross(normal);
      if (detail === 1) {
        const collar = ring(8, undefined, (q) => {
          const p = root
            .clone()
            .addScaledVector(side, 0.019 * cos(q + b))
            .addScaledVector(front, 0.019 * sin(q + b));
          return [p.x, p.y, p.z, 0.89];
        });
        const rim = ring(8, collar, (q) => {
          const a = q + b;
          const petal = cos(4 * q) + 0.21 * sin(3 * a + b);
          const r = fullness * (0.057 + 0.016 * petal);
          const p = tip
            .clone()
            .addScaledVector(side, r * cos(a))
            .addScaledVector(front, r * sin(a))
            .addScaledVector(normal, fullness * (0.028 + 0.039 * petal));
          return [p.x, p.y, p.z, 1.62 + 0.61 * petal];
        });
        const centre = tip.clone().addScaledVector(normal, 0.072 * fullness);
        ring(8, rim, () => [centre.x, centre.y, centre.z, 1.56], true);
        continue;
      }
      shoot(
        root,
        sprig,
        arch,
        5,
        [
          [0, 0.021, 0.76],
          [0.63, 0.019, 1.12],
          [1, 0.016 * fullness, 1.3],
          [1.065, 0, 1.36],
        ],
        b,
      );
      // Split each spray into shorter terminal twigs instead of attaching
      // every bud to a common point. Keep the bases inside the bent sprig.
      for (let k = 0; k < 3; k++) {
        const phase = b + 2.0944 * k + 0.31 * sin(3 * b + k);
        const spread = (spreading ? 1.1 : 0.88) + 0.26 * cos(2 * phase);
        const origin = along(root, sprig, arch, 1 - 0.09 * k);
        const direction = normal
          .clone()
          .multiplyScalar(cos(spread))
          .addScaledVector(side, sin(spread) * cos(phase))
          .addScaledVector(front, sin(spread) * sin(phase));
        cluster(
          origin,
          direction,
          fullness * (0.043 + 0.014 * cos(3.4 * phase)),
          phase,
        );
      }
    }
    if (!detail) {
      // Fit each far silhouette to the same spray tips. Three sectors
      // enclose the offshoots and the central leader closes the crown.
      const normal = axis.clone().addScaledVector(up, 0.12).normalize();
      const side = normal.clone().cross(up).normalize();
      const front = side.clone().cross(normal);
      const centre = joint.clone().add(axis);
      const shoulder = along(joint, axis, curve, 0.73);
      const outline = (angle, centre, radius, shade) => {
        const p = centre
          .clone()
          .addScaledVector(side, radius * cos(angle))
          .addScaledVector(front, radius * sin(angle));
        return [p.x, p.y, p.z, shade];
      };
      const base = ring(3, undefined, (q) =>
        outline(q + a, joint, 0.065, 0.58),
      );
      const neck = ring(3, base, (q) =>
        outline(q + a + 0.3, shoulder, 0.062 * fullness, 1),
      );
      const tipCentre = centre.clone().addScaledVector(normal, 0.122);
      const rim = ring(3, neck, (q) => {
        const angle = q + a + 0.6;
        const radial = side
          .clone()
          .multiplyScalar(cos(angle))
          .addScaledVector(front, sin(angle));
        let extent = 0.012;
        for (const tip of envelope)
          extent = Math.max(extent, tip.dot(radial) - centre.dot(radial));
        return outline(
          angle,
          tipCentre,
          extent + 0.127 * fullness,
          1.57 + 0.39 * sin(2 * angle),
        );
      });
      const end = envelope[0].clone().addScaledVector(normal, 0.077 * fullness);
      ring(3, rim, () => [end.x, end.y, end.z, 1.96], true);
    }
  }
}
