import { point, TAU } from "../colony-math.js";

const { cos, sin, sqrt, max } = Math;

// A broad, fused table with an open fringe of outward-growing branches.
// Sample the same wavy plate for both faces and each branch attachment.
function crown(a, t) {
  const gap = max(0, cos(5 * a + 1.3 * sin(3 * a))) ** 10;
  // Two broad bays cut between fans. Smaller splits run back only
  // through the exposed edge, leaving a continuous supporting shelf.
  const bay = max(0, cos(2 * a + 0.71 * sin(3 * a) - 1.9)) ** 6;
  const ribs = sin(8 * a + 1.9 * cos(3 * a) + 0.75 * t);
  const lobe =
    0.121 * cos(3 * a - 0.42) +
    0.043 * sin(7 * a + 2.8) +
    0.032 * sin(11 * a) -
    0.155 * gap -
    0.202 * bay;
  const fringe = (0.031 * sin(19 * a + ribs) + 0.019 * cos(27 * a)) * t ** 4;
  const r = 0.607 * t * (1 + lobe + fringe);
  return point(
    r * cos(a) + 0.061 * t * t,
    0.393 -
      0.034 * t * t +
      t * (0.031 * sin(a) + 0.012 * cos(4 * a)) +
      t * t * (0.012 * cos(9 * a) + 0.041 * lobe + 0.019 * ribs) +
      t ** 4 * (0.021 * sin(4 * a + 1.2) - 0.022 * gap),
    r * sin(a) * 0.895,
  );
}

// Short upright branchlets crowd the top of each radial arm. Grow these
// from the actual curved axis, including on the outward-reaching fringe.
// A four-sided lip and a recessed centre cost just 12 triangles per shoot.
function comb(ring, stem, angle, seed, edge) {
  const count = edge || sin(seed * 5.33) > -0.44 ? 2 : 1;
  for (let j = 0; j < count; j++) {
    const phase = seed * 2.39996 + j * Math.PI;
    const root = stem(0.32 + j * 0.29 + 0.065 * sin(phase * 5));
    const direction = angle + (j ? -1 : 1) * (1.19 + 0.72 * cos(phase));
    const reach = 0.029 + 0.013 * sin(phase * 3);
    const height = (edge ? 0.052 : 0.041) + 0.013 * cos(phase * 4);
    const radius = 0.011 + 0.0027 * sin(phase * 7);
    const x = root.x + reach * cos(direction);
    const y = root.y + height;
    const z = root.z + reach * sin(direction);
    const base = ring(4, undefined, (v) => [
      root.x + radius * cos(v + phase),
      root.y,
      root.z + radius * sin(v + phase),
      0.59 + 0.18 * sin(v + direction),
    ]);
    const lip = ring(4, base, (v) => [
      x + radius * 0.58 * cos(v + phase),
      y + radius * 0.15 * cos(v + direction),
      z + radius * 0.58 * sin(v + phase),
      2.33 + 0.49 * sin(phase + v) + (edge ? 0.35 : 0),
    ]);
    ring(4, lip, () => [x, y - radius * 0.36, z, 0.31], true);
  }
}

export function tableAcropora(detail, ring, branch) {
  const n = [13, 32, 92][detail];
  let last;
  function layer(t, offset, light) {
    last = ring(n, last, (a) => {
      const p = crown(a, t);
      const fluting = sin(14 * a + 1.6 * cos(5 * a) + 0.62 * t);
      // Radial ribs continue from the stem across the shaded underside.
      const rib = offset < -0.018 ? 1 + 0.19 * fluting : 1;
      const edge = t ** 3 * (0.19 * sin(5 * a + 0.61) + 0.12 * cos(11 * a));
      return [
        p.x,
        p.y + offset * rib,
        p.z,
        light * (1 + 0.12 * fluting + edge),
      ];
    });
  }
  layer(0.17, -0.47, 0.18);
  layer(0.24, -0.186, 0.29);
  if (detail) layer(0.56, -0.077, 0.36);
  if (detail === 2) layer(0.84, -0.041, 0.5);
  layer(1, -0.021, 1.18);
  layer(0.992, 0, 1.97);
  if (detail) layer(0.93, 0, 1.04);
  if (detail === 2) layer(0.76, 0, 0.76);
  layer(0.48, 0, 0.68);
  ring(n, last, () => [0, 0.393, 0, 0.58], true);

  // Keep every fifth primary in both meshes. Reuse some of the close
  // tufts as daughter branches growing from the previous living stem.
  const step = [45, 5, 1][detail];
  let stem;
  for (let i = 0; i < 180; i += step) {
    const split = i % 5 === 1 || (i % 5 === 4 && cos(1.37 * i) > 0.1);
    const root = split ? i - 1 : i;
    const a = root * 2.39996 + 0.119 * cos(4.7 * root);
    const t = 0.961 * sqrt((root + 1) / 180);
    const light = 1.48 + 0.34 * t + 0.19 * sin(3 * a + 6 * t);
    if (split) {
      const foot = stem(0.41 + 0.13 * sin(i * 7.39));
      const angle = a + (sin(i * 3.7) > 0 ? 1.32 : -1.67);
      const reach = 0.034 + 0.012 * cos(i * 4.92);
      const tip = foot
        .clone()
        .add(
          point(
            reach * cos(angle),
            0.052 + 0.019 * sin(i * 1.83),
            reach * sin(angle),
          ),
        );
      branch(foot, tip, 0.011, 0.0054, 0.73, light, 3, true);
      continue;
    }
    const foot = crown(a, t);
    const tip = foot.clone();
    const reach = 0.012 + t * t * 0.042 + 0.009 * sin(i * 3.79);
    const lean = a + 0.38 * sin(i * 3.74);
    tip.x += reach * cos(lean);
    tip.z += reach * sin(lean);
    tip.y += 0.066 + 0.025 * sin(i * 1.89) + 0.018 * cos(a * 5);
    foot.y -= 0.015;
    const w = [0.038, 0.026, 0.016][detail] * (1 + 0.16 * sin(i * 6.89));
    stem = branch(foot, tip, w, w * 0.46, 0.6, light, 3, true);
    if (detail === 2) comb(ring, stem, lean, i, false);
  }
  if (!detail) return;
  for (let i = 0; i < 60; i += detail === 2 ? 1 : 5) {
    const fork = i % 5 === 1;
    const root = fork ? i - 1 : i;
    const a = ((root + 0.31 * sin(root * 4.2)) * TAU) / 60;
    const foot = fork ? stem(0.54) : crown(a, 0.94);
    if (!fork) foot.y -= 0.016;
    const tip = crown(a, 1);
    const reach = 0.059 + 0.031 * sin(2.09 * i) + 0.013 * cos(4 * a);
    const angle = a + (fork ? 0.84 : 0.23 * sin(3.31 * i));
    tip.x += cos(angle) * reach;
    tip.z += sin(angle) * reach;
    tip.y += (fork ? 0.047 : 0.019) + 0.017 * cos(7 * a);
    const w = fork ? 0.011 : 0.017;
    stem = branch(foot, tip, w, w * 0.51, 0.89, 1.91 + 0.21 * sin(i), 3, true);
    if (detail === 2) comb(ring, stem, angle, i + 180, true);
  }
}
