// Optional asset authoring utility. Run with Sharp 0.35 installed.
// Each tile stores erosion, cavity and grain signals for the rock shader.
import sharp from "sharp";
import { generator } from "../src/environment/terrain.js";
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

// Close-range companions repeat over roughly a handspan. Their dimensions
// in cells set spacing, with independent variations in azimuth and wear.
const micro = [
  ["sponge-siphons", 17, 19],
  ["lamellar-lines", 12, 14],
  ["broken-spar", 23, 25],
  ["granite-pockets", 15, 13],
  ["encrusting-rings", 13, 12],
  ["septal-fans", 13, 17],
  ["quartz-laths", 23, 26],
  ["sponge-canals", 16, 13],
  ["limestone-bores", 27, 24],
  ["ribbed-hinges", 17, 17],
  ["silt-burrows", 8, 10],
  ["oyster-flakes", 14, 17],
  ["algal-margins", 13, 11],
  ["star-calyces", 17, 18],
  ["crystal-seams", 9, 16],
  ["meander-grooves", 12, 14],
  ["lace-pores", 30, 30],
  ["shell-whorls", 16, 18],
  ["hairline-checks", 12, 9],
  ["mica-scales", 24, 27],
  ["karst-pins", 18, 23],
  ["rimstone-shelves", 8, 15],
  ["barnacle-plates", 14, 16],
  ["limpet-ribs", 13, 14],
  ["pebble-skins", 24, 21],
  ["chalice-flutes", 13, 17],
  ["shell-crescents", 24, 23],
  ["axial-polyps", 14, 15],
  ["branch-cores", 16, 20],
  ["vesicle-rims", 23, 22],
  ["basalt-shards", 16, 12],
  ["calcite-steps", 10, 13],
];
function microProfile(name, cell, u, v, t, n, g, s, band, small) {
  const { r, edge, value, x, y } = cell;
  const { abs, min, max, hypot, atan2, sin, cos } = Math;
  const a = atan2(y, x);
  const d = r + 0.041 * small + 0.023 * g;
  const border = ramp(edge * 11);
  const patch = ramp(0.69 + 1.56 * t + 0.75 * n);
  const radius = 0.2 + value * 0.17;
  const rim = d - radius;
  const inside = border * ramp(-rim * 16);
  const matrix = band + 0.62 * n + 0.29 * small + 0.11 * g;
  let h;
  switch (name) {
    case "sponge-siphons": {
      const throat = hypot(x * 0.8, y * 1.14) - radius + 0.04 * small;
      h = border * patch * (0.33 * lip(throat, 0.1) - 0.48 * ramp(-throat * 7));
      h -= 0.13 * ramp((s + g - 0.25) * 6);
      break;
    }
    case "lamellar-lines": {
      const splay = 23 * v + 4 * u + 1.35 * t + 0.45 * band;
      h = 0.17 * wave(splay) - 0.14 * lip(wave(splay + 0.17), 0.4);
      h += 0.12 * wave(2 * splay + 0.26 * small) * patch;
      break;
    }
    case "broken-spar": {
      const shard = max(abs(x) * 0.78, abs(y) * 1.61) - radius;
      h = border * ramp(-shard * 25) * (0.42 - 0.8 * value + 0.47 * x);
      h -= 0.17 * lip(shard, 0.062) * border;
      break;
    }
    case "granite-pockets": {
      const pit = d + 0.035 * sin(6 * a) - radius;
      h = -0.45 * border * ramp(-pit * 9) * patch + 0.17 * small;
      h += 0.16 * border * lip(pit - 0.064, 0.072);
      break;
    }
    case "encrusting-rings": {
      const channel = matrix + 0.6 * t;
      h = 0.17 * ramp(channel * 13) + 0.24 * lip(channel, 0.095);
      h -= 0.23 * lip(channel + 0.16, 0.12) + 0.075;
      break;
    }
    case "septal-fans": {
      const teeth = 0.5 + 0.5 * cos(13 * a + 3.8 * d);
      h = inside * (0.42 * teeth - 0.18) - 0.19 * lip(d, 0.15);
      h += border * (0.22 * lip(rim, 0.055) - 0.14 * lip(rim - 0.08, 0.05));
      break;
    }
    case "quartz-laths": {
      const blade = max(abs(x) * 0.63, abs(y - x * 0.19) * 2.1);
      h = border * ramp((radius - blade) * 30) * (0.34 - y * 0.85);
      h -= 0.18 * lip(edge, 0.19) + 0.04;
      break;
    }
    case "sponge-canals": {
      const tract = edge - 0.14 * small;
      h = 0.21 * lip(tract, 0.12) - 0.35 * lip(tract - 0.17, 0.115);
      h += 0.27 * border * (value - 0.5);
      break;
    }
    case "limestone-bores": {
      const hole = hypot(max(0, abs(y) - 0.095), x * 1.34) - radius * 0.72;
      h = patch * border * (-0.44 * ramp(-hole * 13) + 0.21 * lip(hole, 0.074));
      break;
    }
    case "ribbed-hinges": {
      const fan = border * ramp(14 * (y + 0.18 - 0.76 * abs(x)));
      const length = hypot(x, y + 0.18);
      h =
        fan *
        ramp(19 * (0.53 - length)) *
        (0.16 + 0.11 * wave(length * 9) + 0.15 * cos(11 * atan2(x, y + 0.18)));
      h -= 0.23 * fan * lip(length - 0.56, 0.07);
      break;
    }
    case "silt-burrows": {
      const trail = abs(y + 0.08 * sin(11 * x) + 0.065 * n);
      h = border * (-0.3 * lip(trail, 0.074) + 0.2 * lip(trail - 0.1, 0.063));
      h += 0.09 * wave(6 * u + 21 * v + t + 0.3 * band);
      break;
    }
    case "oyster-flakes": {
      const shell = hypot(x * 1.45, y - 0.085) + 0.063 * small;
      h = border * ramp((0.38 - shell) * 16) * (0.15 + 0.16 * wave(shell * 8));
      h -= border * 0.27 * lip(shell - 0.39, 0.08);
      break;
    }
    case "algal-margins": {
      const lobes = d - 0.055 * cos(5 * a) + 0.046 * sin(3 * a);
      h =
        border *
          (0.29 * lip(lobes - 0.26, 0.084) - 0.2 * lip(lobes - 0.39, 0.064)) +
        0.28 * matrix;
      break;
    }
    case "star-calyces": {
      const star = cos(6 * a);
      h =
        border *
        (0.42 * lip(rim - 0.06 * star, 0.081) -
          0.38 * ramp((-rim - 0.06) * 10) +
          0.08 * star);
      break;
    }
    case "crystal-seams": {
      const fault = matrix - 0.29 * t;
      h = 0.38 * lip(fault, 0.073) - 0.26 * lip(edge, 0.068) + 0.24 * g;
      break;
    }
    case "meander-grooves": {
      const fold = wave(11 * u - 8 * v + 1.21 * t + 0.27 * band);
      h = 0.26 * fold - 0.14 * lip(fold - 0.15, 0.31) + 0.06;
      break;
    }
    case "lace-pores": {
      const oval = hypot(x * 1.44, y * 0.78);
      h =
        border *
          patch *
          (0.37 * lip(oval - 0.27, 0.106) - 0.48 * ramp((0.22 - oval) * 13)) +
        0.14 * lip(edge, 0.09);
      break;
    }
    case "shell-whorls": {
      const spiral = wave(d * 7 - a / (2 * Math.PI));
      h =
        inside * (0.17 + 0.22 * spiral) -
        0.21 * border * lip(rim - 0.055, 0.077);
      break;
    }
    case "hairline-checks": {
      const gap = edge + 0.051 * small + 0.02 * g;
      h = -0.41 * lip(gap, 0.059) + 0.16 * lip(gap - 0.088, 0.049);
      h -= 0.18 * lip(n + 0.23 * small, 0.056) * patch;
      break;
    }
    case "mica-scales": {
      const flake = abs(x) * 0.77 + abs(y) * 1.18;
      h = border * ramp((0.37 - flake) * 32) * (value > 0.53 ? 0.39 : -0.31);
      h += 0.14 * lip(flake - 0.35, 0.062) * border;
      break;
    }
    case "karst-pins": {
      const point = ramp((radius - d) * 4.5);
      h = 0.42 * point ** 2 * border - 0.29 * lip(edge, 0.165) + 0.22 * n;
      break;
    }
    case "rimstone-shelves": {
      const dam = wave(4 * u + 17 * v + 0.79 * band + 1.06 * t);
      h = 0.31 * max(dam, 0) ** 4 - 0.2 * ramp(-dam * 3) + 0.24 * small;
      break;
    }
    case "barnacle-plates": {
      const plates = cos(6 * a);
      const slit = max(abs(x) * 1.4, abs(y) * 2.9);
      h = inside * (0.23 + 0.12 * plates - 0.59 * ramp((0.22 - slit) * 19));
      h -= 0.24 * border * lip(rim - 0.021 * plates, 0.062);
      break;
    }
    case "limpet-ribs": {
      const cone = hypot(x, 1.25 * y);
      h =
        border *
        (ramp((0.35 - cone) * 3) * (0.34 + 0.19 * cos(14 * a)) -
          0.19 * lip(cone - 0.33, 0.079));
      break;
    }
    case "pebble-skins": {
      h = border * (0.4 * (value - 0.43) + 0.17 * ramp((0.45 - d) * 4));
      h -= 0.26 * lip(edge, 0.137) + 0.053;
      break;
    }
    case "chalice-flutes": {
      const rimline = rim + 0.053 * sin(8 * a + 4 * d);
      h =
        border * (0.39 * lip(rimline, 0.083) - 0.3 * ramp(-rimline * 8)) +
        0.15 * inside * cos(8 * a);
      break;
    }
    case "shell-crescents": {
      const curl = ramp(5 * (x + 0.08)) * border;
      h = curl * (0.39 * lip(rim, 0.12) - 0.29 * lip(rim + 0.14, 0.084));
      h -= 0.14 * lip(edge, 0.092);
      break;
    }
    case "axial-polyps": {
      const mouth = 0.18 + 0.06 * sin(6 * a);
      h = border * (0.39 * lip(d - mouth, 0.082) - 0.37 * lip(d, 0.14));
      h += 0.11 * cos(12 * a) * lip(d - 0.32, 0.14) * border;
      break;
    }
    case "branch-cores": {
      const tube = hypot(x, 1.17 * y);
      h = border * (0.26 * lip(tube - 0.31, 0.098) - 0.27 * lip(tube, 0.16));
      h += 0.16 * inside * wave(tube * 9 + 0.13 * sin(5 * a));
      break;
    }
    case "vesicle-rims": {
      const bubble = d - 0.14 - 0.26 * value ** 2;
      h = border * (0.22 * lip(bubble, 0.084) - 0.47 * ramp(-bubble * 10));
      h -= 0.22 * max(0, g + s - 0.31);
      break;
    }
    case "basalt-shards": {
      const plane = max(abs(x) * 0.83, abs(x * 0.64 + y * 1.04));
      h = border * ramp((0.32 - plane) * 17) * (0.22 + 0.55 * y - 0.44 * value);
      h += 0.24 * lip(plane - 0.32, 0.045) * border - 0.18 * lip(edge, 0.16);
      break;
    }
    case "calcite-steps": {
      const ledge = 3 * u + 18 * v + 1.1 * band + 0.51 * t;
      h = 0.24 * wave(ledge) + 0.12 * wave(2 * ledge + 0.34) + 0.14 * small;
      break;
    }
    default:
      throw new Error("Unknown microstructure " + name);
  }
  return [
    0.5 + h + 0.11 * n + 0.12 * g + 0.077 * s,
    0.46 - h * 0.69 - 0.16 * small + 0.14 * g,
    0.5 + 0.47 * g + 0.31 * s + 0.29 * band + 0.32 * h,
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
  ...micro.map(([label]) => label),
].entries()) {
  const close = k >= 12 + details.length;
  const size = close ? 512 : 1024;
  if (
    process.argv.length > 2 &&
    !process.argv.slice(2).includes(name) &&
    !(close && process.argv.includes("--micro"))
  )
    continue;
  const detail = close ? micro[k - 12 - details.length] : details[k - 12];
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
        const draw = close ? microProfile : profile;
        [h, pits, grain] = draw(name, cell, u, v, t, n, g, s, band, small);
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
