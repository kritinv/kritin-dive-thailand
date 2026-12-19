import { generator } from "../../../environment/terrain.js";
import { point, forkSides } from "../colony-math.js";

// Broad, interlocking Acropora at Losin. A dark encrusting foot holds
// long axial branches with short, upward-facing daughter branches. All
// three meshes share the same skeleton, even beyond individual tip range.
export function antlers(detail, ring, branch) {
  const n = [5, 12, 28][detail];
  let last;
  for (const [r, y, light] of [
    [0.43, -0.09, 0.15],
    [0.49, 0.1, 0.29],
    [0.27, 0.214, 0.34],
    [0, 0.286, 0.42],
  ]) {
    // Beyond branch detail the low foot is almost completely occluded.
    if (!detail && y === 0.214) continue;
    last = ring(
      n,
      last,
      (a) => {
        const w = r * (1 + 0.12 * Math.cos(5 * a) + 0.065 * Math.sin(9 * a));
        return [
          w * Math.cos(a),
          y + 0.06 * Math.sin(3 * a),
          w * Math.sin(a),
          light,
        ];
      },
      r === 0,
    );
  }
  const random = generator(3846);
  for (let i = 0; i < 13; i++) {
    const a = i * 2.39996 + random() * 0.42;
    const r = 0.12 + 0.552 * Math.sqrt(i / 12);
    const height = 0.794 + random() * 0.18 - r * 0.365;
    const x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    const base = point(0.38 * x, 0.01, 0.38 * z);
    const tip = point(x, height, z);
    const shade = 0.78 + random() * 0.61;
    const width =
      [0.048, 0.035, 0.03][detail] * (1 + 0.095 * Math.cos(i * 4.81));
    const stem = branch(
      base,
      tip,
      width,
      width * 0.49,
      0.18,
      shade,
      [3, 4, 5][detail],
      true,
    );
    const twigs = [i % 5 === 0 ? 1 : 0, i % 4 === 0 ? 3 : 2, 5][detail];
    for (let j = 0; j < 5; j++) {
      const turn = a + j * 2.398 + random() * 0.57;
      const len = 0.121 + random() * 0.138;
      const dx = Math.cos(turn) * len * 0.73,
        dz = Math.sin(turn) * len * 0.73;
      const at = 0.84 - 0.112 * j;
      const start = stem ? stem(at) : base.clone().lerp(tip, at);
      const end = start
        .clone()
        .add(point(dx + 0.095 * x, len * 1.36, dz + 0.095 * z));
      if (j >= twigs) continue;
      const twig = branch(
        start,
        end,
        width * 0.72,
        width * 0.37,
        0.53,
        shade * 1.68,
        detail === 2 ? 4 : 3,
        true,
      );
      if (detail !== 2) continue;
      for (const s of forkSides) {
        // Vary terminal fork density without consuming the shared scaffold's
        // random sequence. Leave some lower twigs with only one daughter.
        if (j >= 3 && s * Math.sin(4.29 * i + 8.97 * j) > 0.79) continue;
        const noise = Math.sin(9.37 * i + 3.54 * j + s);
        const p = twig((s < 0 ? 0.36 : 0.61) + 0.109 * noise);
        const q = p
          .clone()
          .add(
            point(
              dz * s * (0.61 + 0.16 * noise) + 0.034 * x,
              0.073 + len * 0.29 + 0.049 * noise,
              -dx * s * (0.61 - 0.14 * noise) + 0.03 * z,
            ),
          );
        branch(
          p,
          q,
          0.013,
          0.007 + 0.0017 * noise,
          0.88,
          shade * (2.15 + 0.29 * noise),
          3,
          true,
        );
      }
    }
  }
}
