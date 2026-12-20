import * as THREE from "three";
import { generator } from "../../../environment/terrain.js";
import { TAU, point } from "../colony-math.js";

// The dense layer of short tentacles under the long moving ones. Cache
// the bytes across dives, leaving each scene free to dispose its own map.
const n = 1024;
let carpetPixels;
function bakeCarpet() {
  const data = new Uint8Array(n * n * 4);
  const random = generator(713);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = 12 + random() * 16;
  }
  function dab(x, y, radius, shade, ivory) {
    for (let j = Math.floor(y - radius); j <= y + radius; j++)
      for (let i = Math.floor(x - radius); i <= x + radius; i++) {
        const d = ((i - x) ** 2 + (j - y) ** 2) / (radius * radius);
        if (d >= 1) continue;
        const k = 4 * ((j & (n - 1)) * n + (i & (n - 1)));
        data[k] = shade * (1 - 0.63 * d);
        data[k + 1] = ivory * (1 - d);
      }
  }
  for (let i = 0; i < 8100; i++) {
    const x = random() * n,
      y = random() * n;
    const radius = 1.95 + random() * 2.44;
    const angle =
      Math.sin((TAU * y) / n) * 1.27 +
      Math.sin((TAU * x * 3) / n) * 0.83 +
      random() * 1.15;
    const bend = random() * 1.6 - 0.8;
    const length = 20 + random() * 36;
    const brightness = 62 + random() * 99;
    const tip = 100 + random() * 150;
    for (let j = 0; j <= 32; j++) {
      const t = j / 32,
        a = angle + bend * Math.sin(t * 3.1);
      const u = x + Math.cos(a) * t * length,
        v = y + Math.sin(a) * t * length;
      if (j === 32) dab(u, v, radius * 1.12, 224, tip);
      else dab(u, v, radius, brightness * (0.42 + t * 0.58), 0);
    }
  }
  // R holds the short tentacle's relief and G the ivory tip. Pack both
  // slopes into the spare channels so the light catches even the little
  // strands. Wrap both derivatives across the original tile boundary.
  for (let j = 0; j < n; j++) {
    const row = j * n;
    const above = ((j - 1) & (n - 1)) * n;
    const below = ((j + 1) & (n - 1)) * n;
    for (let i = 0; i < n; i++) {
      const k = 4 * (row + i);
      const left = data[4 * (row + ((i - 1) & (n - 1)))];
      const right = data[4 * (row + ((i + 1) & (n - 1)))];
      data[k + 2] = 128 + (right - left) * 0.5;
      data[k + 3] = 128 + (data[4 * (below + i)] - data[4 * (above + i)]) * 0.5;
    }
  }
  return data;
}

export function carpetTexture() {
  carpetPixels ??= bakeCarpet();
  const map = new THREE.DataTexture(carpetPixels, n, n);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
}

// Local accounts of H. magnifica are listed in docs/anemone-beds.md.
export function magnificentBed(site) {
  return [6, 12, 13, 15].includes(site);
}

export function anemone(detail, ring, branch, tentacle, site = -1) {
  // Vary oral-disc folds and tip inflation, keeping the same attachment
  // point and shelter height used by the little resident fish.
  const bulbous = [14, 32, 42].includes(site);
  const trailing = magnificentBed(site) || site === 18 || site === 22;
  const lobes = bulbous ? 5 : trailing ? 4 : 3;
  const turn = site * 1.7;
  const sides = [8, 14, 36][detail];
  // The scalloped oral disc folds over the body, with a slight central dip.
  const fold = (a) =>
    0.062 * Math.cos(a * lobes + turn) + 0.023 * Math.sin(a * 5);
  const radius = (a) =>
    0.456 + 0.051 * Math.sin(lobes * a + turn) + 0.026 * Math.sin(5 * a);
  const surface = (a, r) => 0.163 + 0.086 * Math.sin(3.2 * r) + fold(a) * r;
  let last = ring(sides, undefined, (a) => [
    Math.cos(a) * 0.27,
    -0.24,
    Math.sin(a) * 0.27,
    0.11,
  ]);
  function layer(r, h, light) {
    last = ring(sides, last, (a) => [
      Math.cos(a) * radius(a) * r,
      surface(a, r) + h,
      Math.sin(a) * radius(a) * r,
      light,
    ]);
  }
  if (detail === 2) {
    // The column gathers under a rolled skirt. Slightly stagger its folds
    // so the outer edge does not read as a cut cylinder in profile.
    for (const [radiusScale, height, light] of [
      [0.74, -0.042, 0.32],
      [0.68, 0.017, 0.41],
      [0.82, 0.064, 0.54],
    ]) {
      last = ring(sides, last, (a) => {
        const pleat = Math.sin(9 * a + turn + 8 * height);
        const r = radius(a) * (radiusScale + 0.034 * pleat);
        return [
          Math.cos(a) * r,
          height + fold(a) * radiusScale + 0.011 * pleat,
          Math.sin(a) * r,
          light * (0.93 + 0.16 * pleat),
        ];
      });
    }
    layer(0.952, -0.083, 0.56);
  }
  layer(1, -0.055, 0.59);
  if (detail === 2) layer(1.014, -0.02, 0.72);
  if (detail) layer(0.98, 0.004, 0.83);
  layer(0.71, 0, 1.09);
  if (detail === 2) {
    layer(0.39, 0, 0.97);
    // The tentacle-free centre folds back into a slit. Offset the rim so
    // it follows the oral disc instead of floating above the depression.
    for (const [r, height, light] of [
      [0.13, 0.202, 0.65],
      [0.093, 0.211, 1.25],
      [0.074, 0.192, 0.34],
    ]) {
      last = ring(sides, last, (a) => [
        Math.cos(a) * r * 0.48,
        height + fold(a) * r * 0.58,
        Math.sin(a) * r * 0.14 + 0.003 * Math.cos(2 * a),
        light,
      ]);
    }
  }
  ring(sides, last, () => [0, 0.163, 0, 0.19], true);
  const random = generator(4300 + 59 * site);
  // Golden-angle spacing keeps tips dense without visible rings. Lower
  // levels reuse the same first strands to avoid popping during a transition.
  const count = [16, 86, 416][detail],
    steps = [2, 3, 8][detail];
  // Unit-circle heights for the camera-facing hemisphere, 30 degrees
  // apart in macro views. Smaller LODs only need the closing point.
  const cap = detail === 2 ? [0.5, Math.sqrt(0.75), 1] : [1];
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996 + 0.19 * random();
    const r = Math.sqrt(
      0.023 + 0.951 * ((i * 0.754877666 + random() * 0.083) % 1),
    );
    const x = radius(a) * r * Math.cos(a),
      z = radius(a) * r * Math.sin(a);
    // Adjacent strands grow in tufts. The long forms have a narrower
    // spread of lengths and sweep outwards around the rim of the disc.
    const tuft = Math.sin(16 * x + 5 * z + turn) * Math.cos(12 * z - 5 * x);
    const h = trailing
      ? 0.226 + 0.063 * random() - 0.054 * r + 0.024 * tuft
      : (0.126 + 0.128 * random() - 0.046 * r) * (bulbous ? 0.88 : 1);
    const w =
      [0.014, 0.0094, 0.0063][detail] * (0.82 + 0.48 * random() + 0.13 * tuft);
    const curl = random() * TAU,
      bulb = 0.5 + 0.5 * Math.sin(curl * 5.3),
      shade = 0.57 + random() * 0.54;
    const path = [];
    for (let j = 0; j <= steps; j++) {
      const t = j / steps;
      const bend =
        (trailing ? 0.019 + 0.009 * tuft : 0.036 + 0.009 * bulb) *
        t *
        Math.sin(t * (trailing ? 5.76 : 4.86) + curl);
      const spread =
        1 + ((trailing ? 0.23 * r : 0.18) + 0.065 * Math.cos(curl)) * t;
      const px =
        x * spread + Math.cos(curl) * bend + 0.028 * Math.sin(t * Math.PI);
      const pz =
        z * spread +
        Math.sin(curl) * bend +
        0.019 * t * Math.cos(4 * t + curl) +
        0.011 * t * t * Math.sin(7 * t + curl);
      const y = surface(a, r) - 0.037 + h * t;
      const swell = bulbous
        ? (0.74 + bulb) * Math.exp(-72 * (t - 0.81) ** 2)
        : bulb * THREE.MathUtils.smoothstep(t, 0.73, 0.995);
      path.push({
        p: point(px, y, pz),
        t,
        radius:
          w *
          (bulbous
            ? 1.22 - 0.48 * Math.sin(t * 2.85) + 0.58 * swell
            : 1.17 -
              (trailing ? 0.54 : 0.39) * t +
              0.15 * swell +
              0.052 * Math.sin(8 * t + curl)),
        light: shade * (0.31 + 0.84 * t + 0.31 * t * t),
      });
    }
    // uv.x above 1 stores the normalized cap height. Keep the tangent
    // collinear at the seam. The shader turns the cap towards the eye
    // after applying exactly the same water displacement as its base.
    const end = path.at(-1);
    const axis = end.p.clone().sub(path.at(-2).p).normalize();
    for (const height of cap) {
      path.push({
        p: end.p.clone().addScaledVector(axis, height * end.radius),
        t: 1 + height,
        radius: end.radius,
        light: end.light,
      });
    }
    tentacle(path, curl);
  }
}
