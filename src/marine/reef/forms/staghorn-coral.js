import { up, point } from "../colony-math.js";

export function staghorn(detail, ring, branch) {
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4 + 0.16 * Math.sin(i * 3.89);
    const r = 0.17 + 0.36 * Math.sqrt(i / 9);
    const x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    const tip = point(x, 0.68 - 0.72 * r + 0.054 * Math.cos(i * 1.37), z);
    const root = point(x * 0.28, -0.035, z * 0.28);
    const stem = branch(root, tip, 0.075, 0.036, 0.16, 1, detail + 3, true);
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
      const twig = branch(start, end, 0.042, 0.024, 0.56, 1.56, 3, true);
      if (detail === 2) {
        const fork = twig(0.48 + 0.103 * Math.sin(3 * i + 5 * j));
        offset
          .applyAxisAngle(up, (j % 2 ? 1 : -1) * (1.56 + 0.32 * twist))
          .multiplyScalar(0.66 + 0.16 * twist);
        branch(
          fork,
          fork.clone().add(offset),
          0.024,
          0.014,
          0.97,
          2.51,
          4,
          true,
        );
      }
    }
  }
}
