import { generator } from "../../../environment/terrain.js";
import { point, forkSides } from "../colony-math.js";
import { radialCups } from "./staghorn-coral.js";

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
        const seam =
          Math.max(0, Math.cos(3 * a - 1.3 + 0.52 * Math.sin(4 * a))) ** 5;
        const w =
          r *
          (1 + 0.12 * Math.cos(5 * a) + 0.065 * Math.sin(9 * a) - 0.16 * seam);
        return [
          w * Math.cos(a),
          y + 0.06 * Math.sin(3 * a),
          w * Math.sin(a),
          light * (1 - 0.37 * seam),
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
    // A spreading shoulder grows into open water while shorter arms
    // crowd up behind it. Keep all detail levels on the same axes.
    const shoulder = Math.cos(a - 0.84) * Math.sin(2 * a + 0.21);
    const x = Math.cos(a) * r * (1.06 + 0.21 * shoulder),
      z = Math.sin(a) * r * (0.94 - 0.14 * shoulder);
    const base = point(0.38 * x, 0.01, 0.38 * z);
    const tip = point(x, height + r * 0.2 * shoulder, z);
    const shade = 0.78 + random() * 0.61;
    const width =
      [0.048, 0.035, 0.031][detail] * (1 + 0.135 * Math.cos(i * 4.81));
    const stem = branch(
      base,
      tip,
      width,
      width * (0.4 + 0.08 * shoulder),
      0.18,
      shade,
      [3, 4, 5][detail],
      true,
    );
    const twigs = [i % 5 === 0 ? 1 : 0, i % 4 === 0 ? 3 : 2, 5][detail];
    for (let j = 0; j < 5; j++) {
      const sweep = Math.sin(4.57 * i + 2.21 * j);
      const turn = a + j * 2.398 + random() * 0.57 + 0.46 * sweep;
      const len = 0.121 + random() * 0.138;
      const span = len * (0.79 + 0.31 * sweep - 0.17 * shoulder);
      const dx = Math.cos(turn) * span,
        dz = Math.sin(turn) * span;
      const at = 0.849 - 0.113 * j + 0.042 * Math.sin(turn * 1.7);
      const start = stem ? stem(at) : base.clone().lerp(tip, at);
      const end = start
        .clone()
        .add(
          point(
            dx + 0.084 * x,
            len * (1.16 - 0.26 * sweep + 0.19 * shoulder),
            dz + 0.084 * z,
          ),
        );
      if (j >= twigs) continue;
      const girth = width * (0.62 + 0.028 * j + 0.068 * sweep);
      const twig = branch(
        start,
        end,
        girth,
        girth * (0.43 - 0.067 * sweep),
        0.53,
        shade * 1.68,
        detail === 2 ? 4 : 3,
        true,
      );
      if (detail !== 2) continue;
      // Tubular corallites crowd the exposed ends. Keep the lower joints
      // open, leaving room for daughters to branch in different directions.
      if (j < 3) radialCups(ring, twig, 0.6 * girth, turn, shade * 1.46);
      for (const s of forkSides) {
        // Vary terminal fork density without consuming the shared scaffold's
        // random sequence. Leave some lower twigs with only one daughter.
        if (j >= 3 && s * Math.sin(4.29 * i + 8.97 * j) > 0.79) continue;
        const noise = Math.sin(9.37 * i + 3.54 * j + s);
        // Forks can arise together or widely staggered on the same parent.
        const p = twig(
          (s < 0 ? 0.36 : 0.61) + 0.109 * noise - 0.086 * sweep * s,
        );
        const q = p
          .clone()
          .add(
            point(
              dz * s * (0.49 + 0.17 * noise) + 0.11 * dx + 0.022 * x,
              0.058 + len * 0.24 + 0.044 * noise,
              -dx * s * (0.49 - 0.15 * noise) + 0.11 * dz + 0.023 * z,
            ),
          );
        const radius = girth * (0.58 + 0.067 * noise);
        branch(
          p,
          q,
          radius,
          radius * (0.45 + 0.081 * noise),
          0.88,
          shade * (2.15 + 0.29 * noise),
          3,
          true,
        );
      }
    }
  }
}
