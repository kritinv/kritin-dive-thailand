import { MathUtils } from "three";

const { abs, cos, sin, max, min, sqrt } = Math;
const { smoothstep } = MathUtils;

// Distances are in game metres. See docs/granite.md for the visual
// references. Shape and fracture locations are estimates. Carve into
// each solid radially so a cut can't invert a face or close a swim lane.
export function weatherGranite(position, site, seed) {
  const wear = site === 24 ? 1 : site === 26 ? 0.38 : 0.75;
  const shadow = new Float32Array(position.count);
  const dx = cos(seed);
  const dz = sin(seed);
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i);
    const u = x * dx + z * dz;
    const w = z * dx - x * dz;
    const radius = sqrt(x * x + y * y + z * z);
    const grain = sin(4.1 * u + 3.3 * w + seed) * cos(3.9 * y - w);
    const bend = sin(0.68 * u + seed) * cos(0.96 * w - 0.47 * y);
    // A partly detached outer shell with a worn lip on one flank. Vary
    // the opening and let it pinch out before it encircles the block.
    const dip = y + 0.46 * u - 0.23 * w + 0.42 * bend + 0.09 * grain;
    const fault = dip - 0.92 * dx + 0.27 * sin(1.14 * w - seed);
    const breadth = 0.5 + 0.5 * sin(1.35 * u - 0.76 * w + 1.8 * seed);
    const open = smoothstep(cos(0.51 * u + w * 0.4 + seed), -0.94, 0.38);
    const slot =
      open * (1 - smoothstep(abs(fault), 0.065, 0.37 + 0.49 * breadth));
    const flank = open * (1 - smoothstep(abs(fault + 0.36), 0.06, 0.91));
    // A second, steeper set of joints erodes the crest. The intersections
    // leave a deep hollow and mismatched shoulders on either side.
    const seam = u - 0.38 * w + 0.17 * y + 0.37 * bend + 0.053 * grain;
    const fork = abs(seam + 0.33 * sin(1.8 * y - seed) - 0.65 * dz);
    const split = 1 - smoothstep(fork, 0.055, 0.43 + 0.21 * breadth);
    const step = 1 - smoothstep(abs(seam - 0.26), 0.08, 0.86);
    const pocket = split * flank;
    const crag = 0.5 + 0.5 * sin(1.87 * w + 0.8 * y + 2 * seed + 1.2 * bend);
    const chip = max(0, grain - 0.15) * (0.032 + 0.136 * crag);
    // Short intersecting clefts continue past the main joint. A broad
    // interruption avoids a continuous stripe around the boulder.
    const spur = 0.41 * u + 0.69 * w - 0.52 * y + 0.35 * bend + 0.13 * grain;
    const branch =
      (1 - smoothstep(abs(spur - 1.67 * dx), 0.06, 0.56)) *
      smoothstep(crag + 0.36 * breadth, 0.24, 0.89);
    const cut =
      0.55 * slot +
      0.23 * flank +
      0.54 * split +
      0.12 * step +
      0.24 * pocket +
      0.34 * crag * crag +
      0.39 * branch +
      chip;
    const scale = 1 - min(0.34, (cut * wear) / radius);
    position.setXYZ(i, x * scale, y * scale, z * scale);
    const shade = max(slot, split, 0.61 * flank, 0.76 * branch) + 0.37 * pocket;
    shadow[i] =
      (1 - min(0.91, shade * (0.61 + 0.28 * wear))) *
      (1.15 - 0.41 * crag + 0.13 * grain);
  }
  return shadow;
}
