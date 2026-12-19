import { point, TAU } from "../colony-math.js";

const { cos, sin, sqrt, max } = Math;

// A broad, fused table with an open fringe of outward-growing branches.
// Sample the same wavy plate for both faces and each branch attachment.
function crown(a, t) {
  const gap = max(0, cos(5 * a + 1.3 * sin(3 * a))) ** 10;
  const lobe =
    0.092 * cos(3 * a - 0.42) +
    0.043 * sin(7 * a + 2.8) +
    0.024 * sin(11 * a) -
    0.164 * gap;
  const fringe = (0.024 * sin(19 * a) + 0.013 * cos(27 * a)) * t ** 4;
  const r = 0.607 * t * (1 + lobe + fringe);
  return point(
    r * cos(a) + 0.061 * t * t,
    0.393 -
      0.034 * t * t +
      t * (0.031 * sin(a) + 0.012 * cos(4 * a)) +
      t * t * (0.013 * cos(9 * a) + 0.012 * lobe),
    r * sin(a) * 0.895,
  );
}

export function tableAcropora(detail, ring, branch) {
  const n = [13, 32, 92][detail];
  let last;
  function layer(t, offset, light) {
    last = ring(n, last, (a) => {
      const p = crown(a, t);
      const fluting = sin(14 * a + 1.6 * cos(5 * a) + 0.62 * t);
      // Radial ribs continue from the stem across the shaded underside.
      const rib = offset < -0.018 ? 1 + 0.13 * fluting : 1;
      return [p.x, p.y + offset * rib, p.z, light * (1 + 0.1 * fluting)];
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

  // The middle mesh keeps every fifth tuft in the same spot. A few tall
  // tufts break the contour at long range, with no solid rim above them.
  const step = [45, 5, 1][detail];
  for (let i = 0; i < 180; i += step) {
    const a = i * 2.39996 + 0.07 * cos(4.7 * i);
    const t = 0.961 * sqrt((i + 1) / 180);
    const foot = crown(a, t);
    const tip = foot.clone();
    const reach = 0.01 + t * t * 0.037 + 0.008 * sin(i * 3.79);
    tip.x += reach * cos(a);
    tip.z += reach * sin(a);
    tip.y += 0.064 + 0.023 * sin(i * 1.89) + 0.017 * cos(a * 5);
    foot.y -= 0.015;
    const w = [0.038, 0.026, 0.016][detail] * (1 + 0.16 * sin(i * 6.89));
    branch(foot, tip, w, w * 0.46, 0.6, 1.47 + 0.38 * t, 3, true);
  }
  if (!detail) return;
  for (let i = 0; i < 60; i += detail === 2 ? 1 : 5) {
    const a = ((i + 0.21 * sin(i * 4.2)) * TAU) / 60;
    const foot = crown(a, 0.94);
    foot.y -= 0.016;
    const tip = crown(a, 1);
    const reach = 0.046 + 0.025 * sin(2.09 * i);
    tip.x += cos(a) * reach;
    tip.z += sin(a) * reach;
    tip.y += 0.016 + 0.013 * cos(7 * a);
    branch(foot, tip, 0.017, 0.009, 0.89, 2.08, 3, true);
  }
}
