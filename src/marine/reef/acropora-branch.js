import { point, up } from "./colony-math.js";

const { cos, sin, PI } = Math;

// Medium and near meshes share the same curved centreline for the stem
// and every daughter branch. Only near views resolve the individual cups.
export function acroporaBranch(
  ring,
  a,
  b,
  base,
  tip,
  shade,
  light,
  detail = 2,
) {
  const axis = b.clone().sub(a);
  const length = axis.length();
  axis.normalize();
  const seed = b.x * 81.7 + b.y * 47.2 + b.z * 61.3 + a.x * 13;
  const side = axis
    .clone()
    .cross(Math.abs(axis.y) > 0.98 ? point(1, 0, 0) : up)
    .normalize();
  const front = side.clone().cross(axis);
  const trunk = base > 0.027 && length > 0.2;
  // Spend most of the facets on load-bearing stems. Short terminal forks
  // need only one curved joint, leaving room for a finer silhouette.
  const sprig = base <= 0.016 && length < 0.165;
  const sides =
    detail === 1
      ? trunk
        ? 5
        : 4
      : trunk
        ? 9
        : sprig
          ? 5
          : base > 0.016
            ? 7
            : 6;
  const steps =
    detail === 1
      ? length > 0.19
        ? 2
        : 1
      : length > 0.4
        ? 8
        : length > 0.19
          ? 5
          : sprig
            ? 2
            : 3;
  const sway = length * (0.047 + 0.043 * sin(seed));
  const bend = length * (0.051 + 0.041 * cos(3 * seed));
  const kink = length * 0.017 * cos(seed * 7);
  function centre(t) {
    const arc = sin(t * PI),
      wave = sin(t * PI * 2);
    return a
      .clone()
      .lerp(b, t)
      .addScaledVector(side, arc * sway + wave * kink)
      .addScaledVector(front, -arc * bend + 0.011 * length * sin(3 * PI * t));
  }
  function frame(t) {
    const direction = centre(t + 0.003)
      .sub(centre(t - 0.003))
      .normalize();
    const right = direction.clone().cross(front).normalize();
    return { direction, right, face: right.clone().cross(direction) };
  }
  // Rounded terminal buds and narrower, longer axial tips occur on the
  // same colony. Vary the shoulder without moving any fork attachments.
  const fullness = cos(seed * 2.17);
  const neck = tip * (0.9 + 0.21 * fullness);
  const taper = (t) =>
    base * (1 - t) + neck * t + 0.12 * base * sin(t * PI) * cos(4 * t + seed);
  let last;
  function layer(p, axes, r, brightness, twist, roughness) {
    last = ring(sides, last, (a) => {
      const angle = a + twist;
      const knot = Math.max(0, cos(angle * 3 + twist * 9 + seed)) ** 4;
      const radius =
        r * (1 + roughness * (0.235 * knot + 0.092 * sin(angle * 2 + seed)));
      const x = cos(angle) * radius,
        z = sin(angle) * radius;
      const { right, face } = axes;
      return [
        p.x + right.x * x + face.x * z,
        p.y + right.y * x + face.y * z,
        p.z + right.z * x + face.z * z,
        brightness * (1 + roughness * (0.19 * knot - 0.052)),
      ];
    });
  }
  const rotation = seed % (2 * PI);
  for (let j = 0; j <= steps; j++) {
    const t = j / steps;
    layer(
      centre(t),
      frame(t),
      taper(t),
      shade + (light - shade) * t,
      rotation + 0.68 * t,
      1 - 0.55 * t,
    );
  }
  // Rounded shoulders taper into a small ivory lip and an inset aperture.
  const crown = frame(1);
  const end = (h) =>
    b
      .clone()
      .addScaledVector(crown.direction, h * tip * (1.08 - 0.24 * fullness))
      .addScaledVector(crown.right, h * h * tip * 0.18 * sin(seed));
  layer(
    end(0.62),
    crown,
    neck * ((detail === 1 ? 0.64 : 0.8) + 0.08 * fullness),
    Math.max(2.19, light * 1.27) * (1 + 0.15 * sin(seed * 1.8)),
    rotation + 0.68,
    0.15,
  );
  if (detail === 1) {
    const apex = end(1);
    ring(sides, last, () => [apex.x, apex.y, apex.z, light * 1.7], true);
    return centre;
  }
  layer(
    end(0.94),
    crown,
    neck * (0.45 + 0.09 * fullness),
    Math.max(3.22, light * 1.58) * (1 + 0.11 * sin(seed * 1.8)),
    rotation + 0.68,
    0.07,
  );
  const mouth = end(0.68);
  ring(sides, last, () => [mouth.x, mouth.y, mouth.z, light * 0.24], true);

  // Short outward-facing radial corallites catch light along the flanks.
  const buds = length > 0.4 ? 10 : length > 0.19 ? 3 : 1;
  for (let j = 0; j < buds; j++) {
    const t = 0.16 + (0.72 * (j + 0.5 + 0.29 * sin(seed + 6.8 * j))) / buds;
    const angle = seed + j * 2.39996;
    const { direction, right, face } = frame(t);
    const radial = right
      .multiplyScalar(cos(angle))
      .addScaledVector(face, sin(angle));
    const radius = taper(t);
    // Let a subset of the radial cups grow into short, upturned spurs.
    // Four sides keep the shoulder ring within the near mesh budget.
    const vigour = sin(seed * 1.67 + j * 4.71);
    const spur = vigour > 0.4 && length > 0.065 && radial.y > -0.56;
    const facets = spur ? 4 : 5;
    const size = spur
      ? Math.min(0.013, radius * (0.56 + 0.15 * vigour))
      : Math.min(0.0072, radius * 0.4) * (0.92 + 0.22 * cos(3.4 * j - seed));
    const foot = centre(t).addScaledVector(radial, radius * 0.7);
    const rim = foot
      .clone()
      .addScaledVector(radial, radius * 0.35 + size * (spur ? 2.55 : 1))
      .addScaledVector(direction, size * (spur ? 1.9 + vigour : 1.45));
    if (spur) rim.y += size * (1.2 + vigour);
    const transverse = radial.clone().cross(direction);
    const along = transverse.clone().cross(rim.clone().sub(foot)).normalize();
    const value = shade + (light - shade) * t;
    function cup(p, r, gain, previous) {
      return ring(facets, previous, (angle) => {
        const v = p
          .clone()
          .addScaledVector(transverse, cos(angle) * r)
          .addScaledVector(along, sin(angle) * r);
        return [v.x, v.y, v.z, value * gain];
      });
    }
    let collar = cup(foot, size * 1.38, 0.63);
    if (spur) {
      const shoulder = foot.clone().lerp(rim, 0.77);
      shoulder.addScaledVector(radial, size * 0.31);
      collar = cup(shoulder, size * 0.81, 1.49, collar);
    }
    const lip = cup(
      rim,
      size * (spur ? 0.46 : 0.72),
      spur ? 2.35 : 1.62,
      collar,
    );
    const pore = rim.lerp(foot, spur ? 0.059 : 0.2);
    ring(facets, lip, () => [pore.x, pore.y, pore.z, value * 0.18], true);
  }
  return centre;
}
