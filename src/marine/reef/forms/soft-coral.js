import { up, point } from "../colony-math.js";

const { sin, cos, sqrt } = Math;

// The paired pinnacles both support Dendronephthya. The branch angles and
// spread below are visual variations, not measurements of different species.
// https://sharkrayareas.org/portfolio-item/hin-muang-hin-daeng-isra/
// A single fleshy stalk carries successive tiers of branches. Keep the same
// skeleton for all three distances so the silhouette survives the LOD fade.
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
  const lean = point(0.095 * sin(seed), 0, 0.07 * cos(seed));

  // Fractions follow a bent axis. Turning each cross section with the
  // tangent gives inflated elbows and continuous fluting on the stalk.
  function shoot(base, axis, bow, sides, sections, phase) {
    const right = axis.clone().cross(bow).normalize();
    const tangent = axis.clone();
    const centre = base.clone();
    const front = point(0, 0, 0);
    let last;
    for (const [t, radius, shade] of sections) {
      centre
        .copy(base)
        .addScaledVector(axis, t)
        .addScaledVector(bow, 4 * t * (1 - t));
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
  if (detail) sections.push([0.28, baseWidth, 0.66]);
  if (detail === 2) sections.push([0.5, baseWidth * 1.09, 0.86]);
  sections.push([0.79, 0.074, 0.91], [1, 0.043, 1.08], [1.065, 0, 1.17]);
  shoot(foot, trunk, bow, [4, 7, 14][detail], sections, seed);

  for (let i = 0; i < tiers; i++) {
    const u = i / (tiers - 1);
    const a = seed + i * 2.39996 + 0.23 * sin(i * 7.6);
    const t = (fluffy ? 0.19 : 0.31) + (fluffy ? 0.79 : 0.67) * u;
    const joint = foot
      .clone()
      .addScaledVector(trunk, t)
      .addScaledVector(bow, 4 * t * (1 - t));
    const reach =
      width * (0.12 + 0.91 * sqrt(1 - u)) * (1 + 0.12 * sin(2.1 * a));
    const rise =
      (tree ? 0.242 : 0.192) +
      0.038 * cos(5.7 * a) +
      (fluffy ? 0.08 * (1 - u) : 0);
    const axis = point(reach * cos(a), rise, reach * sin(a));
    const end = joint.clone().add(axis);
    const curve = point(-0.029 * sin(a), -0.047 + u * 0.027, 0.029 * cos(a));

    // Spend the swimming-distance facets on the outline of the spray.
    // The gold-lit lobes wrap inward over a shaded throat instead of
    // meeting at a pointed peak. Offset the folds on adjacent sprays.
    if (!detail) {
      shoot(
        joint,
        axis,
        curve,
        3,
        [
          [0, 0.062, 0.53],
          [0.94, 0.099 * fullness, 1.1],
          [1.31, 0.141 * fullness, 1.56],
          [1.56, 0, 1.94],
        ],
        a,
      );
      continue;
    }
    shoot(
      joint,
      axis,
      curve,
      detail === 2 ? 8 : 5,
      [
        [0, 0.059, 0.55],
        [0.47, 0.044, 0.88],
        [0.92, 0.051 * fullness, 1.06],
        [1.08, 0, 1.24],
      ],
      a,
    );
    const bouquets = tree ? 4 : 5;
    for (let j = 0; j < bouquets; j++) {
      const b = a + 2.4 * j + 0.26 * sin(j + a);
      const span = j ? (0.094 + 0.028 * sin(b * 3)) * fullness : 0.012;
      const sprig = point(
        span * cos(b) + 0.19 * axis.x,
        j ? 0.062 + 0.042 * cos(1.7 * b) : 0.119,
        span * sin(b) + 0.19 * axis.z,
      );
      const tip = end.clone().add(sprig);
      const arch = point(0.009 * cos(b), -0.016, 0.013 * sin(b));
      if (detail === 1) {
        const normal = sprig.clone().addScaledVector(up, 0.057).normalize();
        const side = normal.clone().cross(up).normalize();
        const front = side.clone().cross(normal);
        const collar = ring(8, undefined, (q) => {
          const p = end
            .clone()
            .addScaledVector(side, 0.026 * cos(q + b))
            .addScaledVector(front, 0.026 * sin(q + b));
          return [p.x, p.y, p.z, 0.69];
        });
        const rim = ring(8, collar, (q) => {
          const a = q + b;
          const petal = cos(4 * q) + 0.35 * sin(3 * a + b);
          const r = fullness * (0.057 + 0.017 * petal);
          const p = tip
            .clone()
            .addScaledVector(side, r * cos(a))
            .addScaledVector(front, r * sin(a))
            .addScaledVector(normal, fullness * (0.036 + 0.023 * petal));
          return [p.x, p.y, p.z, 1.51 + 0.67 * petal];
        });
        const centre = tip.clone().addScaledVector(normal, 0.024 * fullness);
        ring(8, rim, () => [centre.x, centre.y, centre.z, 1.14], true);
        continue;
      }
      shoot(
        end,
        sprig,
        arch,
        6,
        [
          [0, 0.031, 0.85],
          [0.57, 0.025, 1.1],
          [0.93, 0.033 * fullness, 1.22],
          [1.12, 0, 1.43],
        ],
        b,
      );
      const normal = sprig.clone().addScaledVector(up, 0.057).normalize();
      const across = normal.clone().cross(up).normalize();
      const along = across.clone().cross(normal);
      const heads = fluffy ? 7 : tree ? 5 : 6;
      for (let k = 0; k < heads; k++) {
        const phase = b + k * 2.4;
        const spread = 1.35 * sqrt(k / heads);
        const direction = normal
          .clone()
          .multiplyScalar(cos(spread))
          .addScaledVector(across, sin(spread) * cos(phase))
          .addScaledVector(along, sin(spread) * sin(phase));
        const radius = fullness * (0.016 + 0.004 * sin(3 * phase));
        const bud = tip
          .clone()
          .addScaledVector(
            direction,
            fullness * (0.052 + 0.012 * cos(phase * 3)),
          );
        branch(tip, bud, radius * 0.86, radius, 0.93, 1.69, 5, true);
        // Interleave folded buds and open eight-rayed feeding crowns.
        if (sin(phase * 8.73) < -0.36) continue;
        const centre = bud.addScaledVector(direction, radius * 0.88);
        const side = direction.clone().cross(normal).normalize();
        if (k === 0) side.copy(across);
        const front = side.clone().cross(direction);
        const crown = ring(16, undefined, (angle) => {
          const open = 0.5 + 0.5 * cos(8 * angle);
          const r = 0.004 + open * (0.019 + 0.004 * cos(3 * angle + b));
          const p = centre
            .clone()
            .addScaledVector(side, r * cos(angle))
            .addScaledVector(front, r * sin(angle))
            .addScaledVector(
              direction,
              0.004 + open * (0.009 + 0.005 * sin(angle + phase)),
            );
          return [p.x, p.y, p.z, 1.37 + 1.56 * open];
        });
        ring(16, crown, () => [centre.x, centre.y, centre.z, 0.74], true);
      }
    }
  }
}
