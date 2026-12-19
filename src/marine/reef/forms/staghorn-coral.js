import { up, point } from "../colony-math.js";

// The dominant axes radiate out over the rock. Staggered side branches
// follow their parent initially and turn upwards towards the growing tip.
export function staghorn(detail, ring, branch) {
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4 + 0.16 * Math.sin(i * 3.89);
    const r = 0.17 + 0.36 * Math.sqrt(i / 9);
    const x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    const tip = point(x, 0.68 - 0.72 * r + 0.054 * Math.cos(i * 1.37), z);
    const root = point(x * 0.28, -0.035, z * 0.28);
    const width =
      [0.061, 0.048, 0.043][detail] * (1 + 0.16 * Math.sin(1.72 * i));
    const stem = branch(
      root,
      tip,
      width,
      width * 0.39,
      0.16,
      1.39,
      detail + 3,
      true,
    );
    const twigs = [i % 2 === 0 ? 1 : 0, 3, 6][detail];
    for (let j = 0; j < twigs; j++) {
      const twist = Math.sin(7.13 * i + 4.32 * j);
      const at = 0.968 - j * 0.116 + 0.03 * twist;
      const start = stem ? stem(at) : root.clone().lerp(tip, at);
      const angle = a + j * 2.4 + twist * 0.29;
      const offset = point(
        0.115 * Math.cos(angle) + x * 0.23,
        0.19 + 0.047 * Math.sin(a + j * 1.56) + 0.021 * twist,
        0.115 * Math.sin(angle) + z * 0.23,
      );
      const end = start.clone().add(offset);
      const thickness = width * (0.61 + 0.08 * twist);
      const twig = branch(
        start,
        end,
        thickness,
        thickness * 0.51,
        0.46,
        1.52 + 0.18 * twist,
        3,
        true,
      );
      if (detail === 2) {
        const side = j % 2 ? 1 : -1;
        const forkCount = j > 2 && twist < -0.1 ? 1 : 2;
        for (let k = 0; k < forkCount; k++) {
          const t = 0.39 + 0.28 * k + 0.097 * Math.sin(3 * i + 5 * j);
          const fork = twig(t);
          const sprig = offset
            .clone()
            .applyAxisAngle(up, side * (k ? -1.73 : 1.43) + 0.33 * twist)
            .multiplyScalar(0.54 + 0.14 * twist - 0.12 * k);
          sprig.y += k ? 0.005 : 0.026;
          const radius = 0.015 - k * 0.003;
          branch(
            fork,
            fork.clone().add(sprig),
            radius,
            radius * 0.51,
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
