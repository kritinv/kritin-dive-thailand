import { up, point } from "../colony-math.js";

// On exposed tips the radial corallites are long enough to break the
// silhouette. Seat a staggered pair on the living axis. The lower lip
// projects beyond the upper one so the small opening faces out and up.
// https://www.vliz.be/imisdocs/publications/245731.pdf#page=65
export function radialCups(ring, axis, width, phase, light) {
  for (let i = 0; i < 2; i++) {
    const angle = phase + 2.4 * i;
    const t = 0.62 + 0.17 * i + 0.054 * Math.sin(3.7 * angle);
    const p = axis(t);
    const tangent = axis(t + 0.02)
      .sub(axis(t - 0.02))
      .normalize();
    const outward = tangent
      .clone()
      .cross(Math.abs(tangent.y) > 0.94 ? point(1, 0, 0) : up)
      .normalize()
      .applyAxisAngle(tangent, angle);
    const across = outward.clone().cross(tangent);
    const size = width * (0.34 + 0.08 * Math.cos(2.1 * angle));
    const mouth = p
      .clone()
      .addScaledVector(outward, width + 1.62 * size)
      .addScaledVector(tangent, size * (2.1 + 0.65 * Math.sin(angle)));
    const lip = outward.clone().addScaledVector(tangent, 0.44).normalize();
    const along = across.clone().cross(lip);
    let last;
    function layer(centre, radius, shade) {
      last = ring(
        4,
        last,
        (a) => {
          const v = centre
            .clone()
            .addScaledVector(across, Math.cos(a) * radius)
            .addScaledVector(along, Math.sin(a) * radius);
          return [v.x, v.y, v.z, shade * light];
        },
        radius === 0,
      );
    }
    layer(p.addScaledVector(outward, 0.45 * width), 1.32 * size, 0.61);
    layer(mouth, size, 1.36);
    layer(mouth, 0.39 * size, 1.62);
    layer(mouth.addScaledVector(lip, -0.63 * size), 0, 0.15);
  }
}

// The dominant axes radiate out over the rock. Staggered side branches
// follow their parent initially and turn upwards towards the growing tip.
export function staghorn(detail, ring, branch) {
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4 + 0.16 * Math.sin(i * 3.89);
    const r = 0.17 + 0.36 * Math.sqrt(i / 9);
    const shoulder = Math.sin(a * 3 + 0.71);
    const x = Math.cos(a) * r * (1.07 + 0.18 * shoulder),
      z = Math.sin(a) * r * (0.97 - 0.13 * shoulder);
    // Neighbouring arms share a growth direction, with broad low sweeps
    // on one shoulder and upright thickets across the opposite rim.
    const vigour = Math.cos(2 * a - 0.65);
    const tip = point(
      x,
      0.68 - 0.72 * r + 0.054 * Math.cos(i * 1.37) + 0.18 * r * vigour,
      z,
    );
    const root = point(x * 0.28, -0.035, z * 0.28);
    const width =
      [0.061, 0.048, 0.043][detail] * (1 + 0.16 * Math.sin(1.72 * i));
    const stem = branch(
      root,
      tip,
      width,
      width * (0.34 + 0.06 * vigour),
      0.16,
      1.39,
      detail + 3,
      true,
    );
    const twigs = [i % 2 === 0 ? 1 : 0, 3, 6][detail];
    for (let j = 0; j < twigs; j++) {
      const twist = Math.sin(7.13 * i + 4.32 * j);
      const at = 0.943 - j * 0.118 + 0.047 * twist;
      const start = stem ? stem(at) : root.clone().lerp(tip, at);
      // Branches nearer an exposed shoulder spread outwards, while
      // branches in its shadow turn upward through gaps in the canopy.
      const angle = a + j * 2.4 + twist * 0.47;
      const reach = Math.cos(angle - a);
      const spread = 0.104 + 0.045 * reach + 0.022 * shoulder;
      const offset = point(
        spread * Math.cos(angle) + x * 0.17,
        0.17 + 0.054 * Math.sin(a + j * 1.56) + 0.03 * twist - 0.04 * reach,
        spread * Math.sin(angle) + z * 0.17,
      );
      const end = start.clone().add(offset);
      const thickness = width * (0.52 + 0.09 * twist + 0.018 * j);
      const twig = branch(
        start,
        end,
        thickness,
        thickness * (0.43 + 0.066 * reach),
        0.46,
        1.52 + 0.18 * twist,
        3,
        true,
      );
      if (detail === 2) {
        radialCups(ring, twig, thickness * 0.6, angle, 1.53 + 0.19 * twist);
        const side = j % 2 ? 1 : -1;
        const forkCount = j > 2 && twist < 0.06 ? 1 : 2;
        for (let k = 0; k < forkCount; k++) {
          const t = 0.39 + 0.28 * k + 0.126 * Math.sin(3 * i + 5 * j + k);
          const fork = twig(t);
          const sprig = offset
            .clone()
            .applyAxisAngle(up, side * (k ? -1.73 : 1.43) + 0.51 * twist)
            .multiplyScalar(0.51 + 0.14 * twist - 0.09 * k);
          // The outside fork continues the parent's sweep. Its sibling
          // rises through a gap, exposing the two tips at different heights.
          sprig.y += k ? 0.012 : 0.047;
          const radius = thickness * (0.53 - 0.083 * k);
          branch(
            fork,
            fork.clone().add(sprig),
            radius,
            radius * (0.42 + 0.067 * twist),
            0.78,
            1.87 + 0.31 * twist,
            4,
            true,
          );
        }
      }
    }
  }
}
