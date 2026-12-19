import { generator } from "../../../environment/terrain.js";
import { point } from "../colony-math.js";

// Long spines form an uneven star above a dark central body.
export function urchin(detail, ring, branch) {
  const sides = [6, 8, 12][detail];
  const base = ring(sides, undefined, (a) => [
    0.077 * Math.cos(a),
    -0.043,
    0.077 * Math.sin(a),
    0.41,
  ]);
  const shell = ring(sides, base, (a) => [
    0.088 * Math.cos(a),
    0.073,
    0.088 * Math.sin(a),
    0.95,
  ]);
  ring(sides, shell, () => [0, 0.1, 0, 1.3], true);
  const random = generator(382);
  for (let i = 0; i < [0, 22, 84][detail]; i++) {
    const a = i * 2.4;
    const y = random(),
      r = Math.sqrt(1 - y * y);
    const direction = point(r * Math.cos(a), y, r * Math.sin(a));
    const root = point(0, 0.046, 0);
    branch(
      root,
      root.clone().addScaledVector(direction, 0.14 + 0.166 * random()),
      0.007,
      0.0007,
      0.36,
      1.9,
    );
  }
}
