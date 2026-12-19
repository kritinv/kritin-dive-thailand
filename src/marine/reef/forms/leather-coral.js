import { point } from "../colony-math.js";

// A soft leather cap with a curled, wavy lip and a narrowed stalk.
export function leather(detail, ring, branch) {
  const n = [8, 21, 43][detail];
  let last;
  function cap(a, r) {
    const edge =
      0.4 * r * (1 + 0.12 * Math.cos(4 * a) + 0.076 * Math.sin(7 * a));
    const y =
      0.41 +
      r * r * (0.095 + 0.084 * Math.sin(5 * a) + 0.051 * Math.cos(8 * a));
    return point(edge * Math.cos(a), y, edge * Math.sin(a));
  }
  function level(r, h, light) {
    last = ring(
      n,
      last,
      (a) => {
        const p = cap(a, r);
        return [p.x, p.y + h, p.z, light];
      },
      r === 0,
    );
  }
  level(0.37, -0.492, 0.23);
  level(0.26, -0.171, 0.59);
  level(0.93, -0.057, 0.68);
  level(1, 0, 1.13);
  if (detail) level(0.88, 0.023, 1.27);
  level(0, 0.014, 1);
  if (detail !== 2) return;
  for (let i = 0; i < 116; i++) {
    const a = i * 2.4,
      r = 0.93 * Math.sqrt(i / 116),
      p = cap(a, r);
    const tip = p
      .clone()
      .add(
        point(
          0.014 * Math.cos(a),
          0.064 + 0.015 * Math.sin(i),
          0.013 * Math.sin(a),
        ),
      );
    branch(p, tip, 0.006, 0.01, 0.64, 1.64, 3, true);
  }
}
