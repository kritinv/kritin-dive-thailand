// Optional asset authoring utility. Run with Sharp 0.35 installed.
// Each tile stores erosion, cavity and grain signals for the rock shader.
import sharp from "sharp";
import { generator } from "../src/environment/terrain.js";
const size = 1024;
function field(seed) {
  const rng = generator(seed);
  const a = Float32Array.from({ length: 256 * 256 }, () => rng() - 0.5);
  return (u, v, n) => {
    const x = u * n,
      y = v * n,
      i = Math.floor(x),
      j = Math.floor(y);
    let t = x - i,
      b = y - j;
    t = t * t * (3 - 2 * t);
    b = b * b * (3 - 2 * b);
    const first = (((j % n) + n) % n) * 256,
      next = ((((j + 1) % n) + n) % n) * 256;
    const l = ((i % n) + n) % n,
      r = (l + 1) % n;
    return (
      (a[first + l] * (1 - t) + a[first + r] * t) * (1 - b) +
      (a[next + l] * (1 - t) + a[next + r] * t) * b
    );
  };
}
// Wrap the cell keys, but leave their spatial coordinates unwrapped.
// This allows pieces of a shell or mineral to cross a tile seam intact.
function grains(seed, nx, ny) {
  const rng = generator(seed);
  const points = Array.from({ length: nx * ny }, () => [
    0.14 + 0.72 * rng(),
    0.14 + 0.72 * rng(),
    rng(),
    rng() * Math.PI * 2,
  ]);
  return (u, v) => {
    const x = u * nx,
      y = v * ny;
    const i = Math.floor(x),
      j = Math.floor(y);
    let first = Infinity,
      second = Infinity,
      dx,
      dy,
      value,
      angle;
    for (let cy = j - 1; cy <= j + 1; cy++) {
      const row = ((cy + ny) % ny) * nx;
      for (let cx = i - 1; cx <= i + 1; cx++) {
        const p = points[row + ((cx + nx) % nx)];
        const a = x - cx - p[0],
          b = y - cy - p[1];
        const d = a * a + b * b;
        if (d < first) {
          second = first;
          first = d;
          dx = a;
          dy = b;
          value = p[2];
          angle = p[3];
        } else if (d < second) second = d;
      }
    }
    const r = Math.sqrt(first),
      edge = Math.sqrt(second) - r;
    const c = Math.cos(angle),
      s = Math.sin(angle);
    return { r, edge, value, x: dx * c + dy * s, y: dy * c - dx * s };
  };
}

const details = [
  ["granite-slabs", 7, 12],
  ["limestone-honeycomb", 30, 34],
  ["shell-casts", 31, 30],
  ["branch-fragments", 21, 22],
  ["table-rims", 10, 17],
  ["lettuce-folds", 12, 18],
  ["seamount-blocks", 12, 11],
  ["tube-mouths", 39, 40],
  ["coralline-islands", 17, 15],
  ["scoured-granite", 13, 6],
  ["feldspar-flakes", 50, 43],
  ["canyon-bedding", 7, 30],
  ["chimney-flutes", 23, 5],
  ["karst-runoff", 20, 7],
  ["corallite-cups", 49, 47],
  ["buried-discs", 21, 24],
];
const ramp = (x) => Math.max(0, Math.min(1, x));
const lip = (x, width) => ramp(1 - Math.abs(x) / width);
const wave = (x) => Math.cos(2 * Math.PI * x);

// Distances are in cells. Masks fade at a cell boundary unless a joint
// deliberately follows the boundary. High red means raised relief.
function profile(name, cell, u, v, t, n, g, s, band, small) {
  const { r, edge, value, x, y } = cell;
  const { abs, sin, atan2, max, hypot } = Math;
  const border = ramp(edge * 10);
  const worn = 0.12 * g + 0.09 * s;
  const q = r + 0.048 * small + 0.022 * s;
  let relief,
    grain = 0.53 * g + 0.35 * s;
  switch (name) {
    case "granite-slabs": {
      const gap = lip(edge, 0.086 + 0.055 * n);
      const quartz = lip(band + 0.14 * small, 0.034);
      relief =
        0.19 * border * (value - 0.42) - 0.42 * gap + 0.22 * quartz + 0.08 * n;
      grain += 0.2 * quartz;
      break;
    }
    case "limestone-honeycomb": {
      const pit = ramp((0.29 + 0.21 * value - q) * 5) * border;
      relief = 0.24 * lip(edge, 0.14) - 0.39 * pit + 0.16 * band;
      grain -= 0.19 * pit;
      break;
    }
    case "shell-casts": {
      const shell = hypot(x * 1.35, y - 0.04);
      const fan =
        ramp(14 * (y + 0.18 - abs(x) * 0.55)) *
        ramp((0.37 - shell) * 24) *
        border;
      const ribs = wave(2.6 * atan2(x, y + 0.19));
      relief =
        fan * (0.15 + 0.12 * ribs + 0.16 * lip(shell - 0.32, 0.055)) -
        0.12 * lip(shell - 0.39, 0.052) * border +
        0.1 * band;
      grain += 0.2 * fan;
      break;
    }
    case "branch-fragments": {
      const stem = hypot(max(0, abs(x) - 0.25), y - 0.035 * sin(12 * x));
      const fork = hypot(
        max(0, abs((x + y) * 0.707 - 0.1) - 0.13),
        (x - y) * 0.707 + 0.12,
      );
      const d = Math.min(stem, fork + 0.024);
      relief =
        border * (0.34 * ramp((0.123 - d) * 13) - 0.18 * lip(d - 0.141, 0.05)) +
        0.14 * n;
      break;
    }
    case "table-rims": {
      const rim = q + 0.05 * wave(x * 2.4) - 0.36;
      relief =
        border *
          (0.19 * ramp(-rim * 7) +
            0.22 * lip(rim, 0.06) -
            0.28 * lip(rim - 0.097, 0.09)) +
        0.12 * small;
      break;
    }
    case "lettuce-folds": {
      const fold = wave(7 * u - 20 * v + 1.25 * band + 0.3 * n + 1.5 * t);
      relief =
        0.22 * fold +
        0.17 * max(0, fold) ** 5 +
        0.17 * border * (value - 0.5) -
        0.09;
      grain += 0.17 * fold;
      break;
    }
    case "seamount-blocks": {
      const chip = ramp((edge - 0.11 + small * 0.18) * 9);
      relief =
        0.24 * (value - 0.45) * border +
        0.29 * chip -
        0.19 +
        0.14 * band -
        0.23 * ramp((s + g - 0.29) * 4);
      break;
    }
    case "tube-mouths": {
      const d = q - 0.115 - 0.16 * value;
      const patch = ramp(0.55 + 2.1 * t + 0.7 * n);
      relief =
        patch * border * (0.36 * lip(d, 0.081) - 0.41 * ramp(-d * 13)) +
        0.17 * band +
        0.14 * n;
      break;
    }
    case "coralline-islands": {
      const coast = band + 0.5 * small + 0.31 * n + 0.12 * g + 0.057 * s;
      const shelf = ramp(coast * 7);
      relief =
        0.23 * shelf + 0.18 * lip(coast, 0.075) - 0.13 - 0.12 * lip(edge, 0.09);
      grain += 0.29 * (shelf - 0.5);
      break;
    }
    case "scoured-granite": {
      const scour = wave(23 * u + 4 * v + 1.3 * t + 0.12 * n);
      const trench = lip(q - 0.39, 0.067) * border;
      relief =
        0.2 * scour * ramp(0.56 - 1.2 * band) -
        0.23 * trench +
        0.32 * small +
        0.21 * t;
      break;
    }
    case "feldspar-flakes": {
      const crystal =
        ramp((0.29 - abs(x * 0.78) - abs(y * 1.83)) * 19) * border;
      relief =
        0.43 * crystal * (value > 0.33 ? 1 : -1) +
        0.21 * band +
        0.15 * n -
        0.105 * lip(edge, 0.115);
      grain += 0.21 * crystal;
      break;
    }
    case "canyon-bedding": {
      const strata = wave(4 * u + 29 * v + 1.03 * t + 0.28 * band + 0.1 * n);
      const seam = lip(edge, 0.063);
      relief =
        0.16 * strata +
        0.18 * border * (value - 0.5) -
        0.26 * seam +
        0.17 * band;
      break;
    }
    case "chimney-flutes": {
      const cut = wave(17 * u + v + 0.38 * t + 0.31 * band);
      relief =
        -0.32 * max(0, cut) ** 3 +
        0.17 * n +
        0.14 * border +
        0.12 * small -
        0.034;
      grain += 0.24 * value * border - 0.1;
      break;
    }
    case "karst-runoff": {
      const slot = ramp((0.19 - edge + 0.047 * small) * 6);
      relief =
        -0.37 * slot +
        0.18 * lip(edge - 0.215, 0.11) +
        0.18 * n +
        0.18 * band +
        0.045;
      break;
    }
    case "corallite-cups": {
      const spokes = wave(1.91 * atan2(y, x));
      relief =
        border *
          (0.31 * lip(q - 0.28, 0.103) -
            0.32 * ramp((0.22 - q) * 7) +
            0.08 * spokes) +
        0.11 * n;
      break;
    }
    case "buried-discs": {
      const d = hypot(x * 1.5, y) - 0.36;
      const uncovered = ramp(0.65 + 2.4 * t - 1.4 * x) * border;
      relief =
        (0.25 * lip(d, 0.045) +
          0.09 * wave(d * 9) * ramp(-d * 12) -
          0.19 * lip(d - 0.08, 0.075)) *
          uncovered +
        0.19 * n +
        0.18 * band;
      break;
    }
    default:
      throw new Error("Unknown habitat tile " + name);
  }
  return [
    0.51 + relief + worn,
    0.46 - 0.67 * relief + 0.18 * small - 0.11 * g,
    0.49 + grain,
  ];
}

for (const [k, name] of [
  "granite-veins",
  "limestone-karst",
  "volcanic-tuff",
  "reef-rubble",
  "granite-joints",
  "reef-cement",
  "shell-gravel",
  "silt-ripples",
  "coral-shingle",
  "sponge-holes",
  "pitted-crust",
  "plate-edges",
  ...details.map(([label]) => label),
].entries()) {
  if (process.argv.length > 2 && !process.argv.slice(2).includes(name))
    continue;
  const detail = details[k - 12];
  const sample = detail && grains(1293 + k, detail[1], detail[2]);
  const f = field(510 + k),
    rgb = Buffer.alloc(size * size * 3);
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const u = i / size,
        v = j / size;
      const t = f(u, v, 8),
        n = f(v, u, 32),
        g = f(u, v, 128),
        s = f(v, u, 256);
      const a = u + 0.042 * t + 0.009 * n + 0.002 * g,
        b = v + 0.058 * n + 0.004 * s;
      const band = f(a, b, 16),
        small = f(a, b, 64);
      const { abs, cos, max } = Math;
      let h, pits, grain;
      if (sample) {
        const cell = sample(
          u + 0.011 * t + 0.004 * n + 0.0008 * g,
          v + 0.014 * band + 0.004 * small + 0.001 * s,
        );
        [h, pits, grain] = profile(name, cell, u, v, t, n, g, s, band, small);
      } else if (k === 0) {
        const seam = max(
          0,
          1 - abs(0.4 * t + 0.29 * n + 0.15 * g + 0.07 * s) * 27,
        );
        h = 0.53 + seam * 0.4 + 0.26 * g + 0.21 * s;
        pits = 0.52 - 0.31 * seam - 0.45 * s;
        grain = 0.5 + 0.61 * g + 0.33 * s;
      } else if (k === 1) {
        const hole = max(0, -0.15 + 1.7 * band + 0.48 * small + 0.3 * s);
        h = 0.59 - 0.85 * hole + 0.28 * g + 0.23 * small;
        pits = 0.34 + 0.95 * hole;
        grain = 0.51 + 0.31 * small + 0.35 * s;
      } else if (k === 2) {
        const layer = cos(
          (v * 19 + u * 4 + 0.62 * t + 0.09 * n + 0.025 * s) * Math.PI * 2,
        );
        h = 0.51 + 0.15 * layer + 0.26 * band + 0.24 * s;
        pits = 0.53 + 0.23 * small - 0.15 * layer;
        grain = 0.5 + 0.46 * g + 0.43 * n;
      } else if (k === 3) {
        const chip = max(0, 1 - abs(small + 0.13 * g + 0.034 * n) * 9);
        h = 0.46 + 0.5 * small + 0.31 * chip + 0.19 * s;
        pits = 0.51 - 0.37 * chip - 0.26 * small;
        grain = 0.49 + 0.4 * s - 0.42 * small;
      } else {
        const wave = (n, phase) => Math.cos(2 * Math.PI * (n + phase));
        const ridges = wave(15 * u + 3 * v, 0.44 * t + 0.09 * g);
        const swash = wave(33 * v + 7 * u, 0.48 * n + 0.2 * t + 0.04 * s);
        const cells = abs(band + 0.15 * small + 0.05 * g);
        const pores = max(0, 1 - abs(small + 0.29 * g) * 6);
        const joints = max(0, 1 - abs(ridges + 0.13 * small) * 9);
        const voids = max(0, 1 - abs(band - 0.53 * small + 0.09 * s) * 8);
        switch (k) {
          case 4: // Two intersecting sets of joints in granite
            h = 0.57 - 0.51 * joints - 0.18 * voids + 0.34 * g + 0.16 * n;
            pits = 0.42 + 0.5 * joints + 0.16 * voids - 0.15 * s;
            grain = 0.47 + 0.57 * g + 0.36 * s;
            break;
          case 5: // Cemented sand in the channels between reef heads
            h = 0.54 + 0.29 * small + 0.31 * g + 0.26 * t - 0.22 * pores;
            pits = 0.5 - 0.26 * n + 0.21 * pores;
            grain = 0.47 + 0.37 * n + 0.48 * s;
            break;
          case 6: // Broken shell rims with bright edges
            h = 0.34 + 0.38 * pores + 0.33 * small + 0.17 * swash;
            pits = 0.55 - 0.42 * pores - 0.39 * small;
            grain = 0.45 + 0.55 * s + 0.19 * pores;
            break;
          case 7: // Low wave crests in fine sediment
            h = 0.52 + 0.21 * swash + 0.13 * g + 0.17 * s;
            pits = 0.51 - 0.15 * swash + 0.19 * small;
            grain = 0.47 + 0.28 * s + 0.12 * t;
            break;
          case 8: // Sloping tiles with partially buried broken tips
            h = 0.42 + 0.55 * cells + 0.22 * pores + 0.23 * g;
            pits = 0.46 + 0.43 * voids - 0.44 * cells;
            grain = 0.45 + 0.51 * s + 0.15 * ridges;
            break;
          case 9: // Round borings inside broad crusts
            {
              const dip = max(0, small * 2.5 - 0.32) * max(0.1, 0.74 + n);
              h = 0.58 - 0.57 * dip + 0.27 * band + 0.15 * s;
              pits = 0.4 + 0.65 * dip + 0.14 * g;
              grain = 0.5 + 0.42 * g + 0.2 * s;
            }
            break;
          case 10: // Iron coloured crust on exposed ridges
            h = 0.4 + 0.39 * cells - 0.25 * pores + 0.4 * n + 0.22 * g;
            pits = 0.55 - 0.28 * n + 0.27 * pores;
            grain = 0.53 + 0.51 * g - 0.17 * voids;
            break;
          case 11: // Curled margins with erosion behind each lip
            {
              const edge = wave(
                4 * u - 9 * v,
                1.96 * t + 0.35 * n + 0.22 * band,
              );
              h = 0.39 + 0.39 * max(0, edge) ** 3 + 0.32 * g + 0.21 * n;
              pits = 0.47 - 0.33 * edge + 0.15 * s;
              grain = 0.48 + 0.42 * s + 0.36 * band;
            }
            break;
        }
      }
      let off = (j * size + i) * 3;
      for (const c of [h, pits, grain])
        rgb[off++] = Math.max(0, Math.min(255, Math.round(c * 255)));
    }
  await sharp(rgb, { raw: { width: size, height: size, channels: 3 } })
    .jpeg({ quality: 90, chromaSubsampling: "4:4:4" })
    .toFile("assets/textures/" + name + ".jpg");
}
