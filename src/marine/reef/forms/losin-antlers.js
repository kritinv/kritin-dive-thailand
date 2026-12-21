import { generator } from "../../../environment/terrain.js";
import { point, forkSides } from "../colony-math.js";
import { radialCups } from "./staghorn-coral.js";

// Broad, interlocking Acropora at Losin. A dark encrusting foot holds
// long axial branches with short, upward-facing daughter branches. All
// three meshes share the same skeleton, even beyond individual tip range.
export function antlers(detail, ring, branch) {
  // A low, scalloped skirt around the stems. Deep runnels continue
  // down the lip. The finer rings follow this same outline up close.
  const n = [5, 14, 44][detail];
  let last;
  for (const [r, y, light, minDetail] of [
    [0.35, -0.112, 0.15, 0],
    [0.409, -0.025, 0.21, 2],
    [0.404, 0.038, 0.28, 0],
    [0.345, 0.08, 0.36, 1],
    [0.196, 0.108, 0.31, 1],
    [0, 0.132, 0.28, 0],
  ]) {
    if (detail < minDetail) continue;
    last = ring(
      n,
      last,
      (a) => {
        const angle = a + 0.53 * y;
        const fluting = Math.sin(8 * angle + 1.3 * Math.cos(3 * a) + 0.6);
        const seam =
          Math.max(0, Math.cos(5 * angle - 1.3 + 0.68 * Math.sin(4 * a))) ** 4;
        const edge = Math.max(0, (r - 0.19) * 4.6);
        const width =
          r *
          (1 + edge * (0.128 * Math.cos(3 * a) + 0.09 * fluting - 0.21 * seam));
        const lift =
          edge * (0.023 * fluting + 0.019 * Math.sin(3 * a) - 0.031 * seam);
        return [
          width * Math.cos(a),
          y + lift,
          width * Math.sin(a),
          light * (1 + edge * (0.21 * fluting - 0.44 * seam)),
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
    const base = point(0.31 * x, -0.027, 0.31 * z);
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
    // Flare into the actual curved stem. Each ridge merges with the
    // next at its foot, breaking up the gap between the larger arms.
    if (detail === 2) {
      let previous;
      for (const [t, flare] of [
        [0.05, 2.8],
        [0.15, 2.12],
        [0.235, 1.36],
        [0.31, 0.55],
      ]) {
        const centre = stem(t);
        previous = ring(7, previous, (angle) => {
          const rib = Math.cos(3 * angle + a + t * 4);
          const radius =
            width * flare * (1 + 0.19 * rib + 0.16 * Math.sin(angle - a));
          return [
            centre.x + radius * Math.cos(angle),
            centre.y + 0.005 * rib,
            centre.z + radius * Math.sin(angle),
            (0.16 + t * 1.18) * (0.93 + 0.22 * rib),
          ];
        });
      }
    }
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
