import tile4 from "../../assets/textures/granite-joints.jpg";
import tile5 from "../../assets/textures/reef-cement.jpg";
import tile6 from "../../assets/textures/shell-gravel.jpg";
import tile7 from "../../assets/textures/silt-ripples.jpg";
import tile8 from "../../assets/textures/coral-shingle.jpg";
import tile9 from "../../assets/textures/sponge-holes.jpg";
import tile10 from "../../assets/textures/pitted-crust.jpg";
import tile11 from "../../assets/textures/plate-edges.jpg";
import slabs from "../../assets/textures/granite-slabs.jpg";
import honeycomb from "../../assets/textures/limestone-honeycomb.jpg";
import shellCasts from "../../assets/textures/shell-casts.jpg";
import fragments from "../../assets/textures/branch-fragments.jpg";
import rims from "../../assets/textures/table-rims.jpg";
import lettuce from "../../assets/textures/lettuce-folds.jpg";
import blocks from "../../assets/textures/seamount-blocks.jpg";
import tubes from "../../assets/textures/tube-mouths.jpg";
import islands from "../../assets/textures/coralline-islands.jpg";
import scour from "../../assets/textures/scoured-granite.jpg";
import feldspar from "../../assets/textures/feldspar-flakes.jpg";
import beds from "../../assets/textures/canyon-bedding.jpg";
import flutes from "../../assets/textures/chimney-flutes.jpg";
import channels from "../../assets/textures/karst-runoff.jpg";
import cups from "../../assets/textures/corallite-cups.jpg";
import discs from "../../assets/textures/buried-discs.jpg";
import veins from "../../assets/textures/granite-veins.jpg";
import karst from "../../assets/textures/limestone-karst.jpg";
import tuff from "../../assets/textures/volcanic-tuff.jpg";
import chips from "../../assets/textures/reef-rubble.jpg";
import spongeSiphons from "../../assets/textures/sponge-siphons.jpg";
import lamellarLines from "../../assets/textures/lamellar-lines.jpg";
import brokenSpar from "../../assets/textures/broken-spar.jpg";
import granitePockets from "../../assets/textures/granite-pockets.jpg";
import encrustingRings from "../../assets/textures/encrusting-rings.jpg";
import septalFans from "../../assets/textures/septal-fans.jpg";
import quartzLaths from "../../assets/textures/quartz-laths.jpg";
import spongeCanals from "../../assets/textures/sponge-canals.jpg";
import limestoneBores from "../../assets/textures/limestone-bores.jpg";
import ribbedHinges from "../../assets/textures/ribbed-hinges.jpg";
import siltBurrows from "../../assets/textures/silt-burrows.jpg";
import oysterFlakes from "../../assets/textures/oyster-flakes.jpg";
import algalMargins from "../../assets/textures/algal-margins.jpg";
import starCalyces from "../../assets/textures/star-calyces.jpg";
import crystalSeams from "../../assets/textures/crystal-seams.jpg";
import meanderGrooves from "../../assets/textures/meander-grooves.jpg";
import lacePores from "../../assets/textures/lace-pores.jpg";
import shellWhorls from "../../assets/textures/shell-whorls.jpg";
import hairlineChecks from "../../assets/textures/hairline-checks.jpg";
import micaScales from "../../assets/textures/mica-scales.jpg";
import karstPins from "../../assets/textures/karst-pins.jpg";
import rimstoneShelves from "../../assets/textures/rimstone-shelves.jpg";
import barnaclePlates from "../../assets/textures/barnacle-plates.jpg";
import limpetRibs from "../../assets/textures/limpet-ribs.jpg";
import pebbleSkins from "../../assets/textures/pebble-skins.jpg";
import chaliceFlutes from "../../assets/textures/chalice-flutes.jpg";
import shellCrescents from "../../assets/textures/shell-crescents.jpg";
import axialPolyps from "../../assets/textures/axial-polyps.jpg";
import branchCores from "../../assets/textures/branch-cores.jpg";
import vesicleRims from "../../assets/textures/vesicle-rims.jpg";
import basaltShards from "../../assets/textures/basalt-shards.jpg";
import calciteSteps from "../../assets/textures/calcite-steps.jpg";
import * as T from "three";
import { reefProfile } from "../marine/reef/reef-profiles.js";
import rockUrl from "../../assets/textures/rock.jpg";
import corallineUrl from "../../assets/textures/coralline.jpg";
import sandUrl from "../../assets/textures/sand.jpg";
import normalUrl from "../../assets/textures/rock-normal.jpg";
import { generator } from "./terrain.js";
import { crustDetail, seabedGrains } from "./seabed-grains.js";
import { reefShade } from "./reef-shade.js";

// A wave-cut face sheds softer material first. Trace the broken edges
// through several scales of the same field so the little chips follow
// centimetre-wide scars instead of scattering all over the rock. Only
// the signed height survives in alpha alongside the larger bores.
function weatherStone(bytes, n) {
  const random = generator(81296);
  const field = new Float32Array(n * n);
  const mask = n - 1;
  for (const [span, amplitude] of [
    [128, 0.78],
    [64, 0.66],
    [32, 0.48],
    [16, 0.29],
    [8, 0.16],
    [4, 0.091],
    [2, 0.052],
  ]) {
    const cells = n / span;
    const grid = new Float32Array(cells * cells);
    for (let i = 0; i < grid.length; i++)
      grid[i] = amplitude * (2 * random() - 1);
    for (let y = 0; y < n; y++) {
      const t = (y % span) / span;
      const v = t * t * (3 - 2 * t);
      const row = Math.floor(y / span) * cells;
      const next = (row + cells) % grid.length;
      for (let i = 0; i < cells; i++) {
        const j = (i + 1) % cells;
        const a = grid[row + i] * (1 - v) + grid[next + i] * v;
        const b = grid[row + j] * (1 - v) + grid[next + j] * v;
        const start = y * n + i * span;
        for (let x = 0; x < span; x++) {
          const u = x / span;
          field[start + x] += a + (b - a) * u * u * (3 - 2 * u);
        }
      }
    }
  }
  // Integer shear wraps both axes seamlessly. The opposite shear
  // varies the strength of the ledge, breaking the contours into arcs.
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = (y * n + x) * 4;
      const wear = field[y * n + ((x - y) & mask)];
      if (wear < 0.02 || wear > 0.78) continue;
      const strength = field[((x + y) & mask) * n + x];
      const patch = T.MathUtils.smoothstep(strength, -0.51, 0.24);
      // A wider shaded foot lies just below a broken, pale leading
      // edge. Leave the depths of the original fractures unobstructed.
      const low = 1 - T.MathUtils.smoothstep(Math.abs(wear - 0.21), 0.03, 0.19);
      const high =
        1 - T.MathUtils.smoothstep(Math.abs(wear - 0.38), 0.01, 0.12);
      const step =
        T.MathUtils.smoothstep(wear, 0.31, 0.59) *
        (1 - T.MathUtils.smoothstep(wear, 0.6, 0.78));
      const h =
        patch * (1 - bytes[i] / 255) * (43 * high + 13 * step - 68 * low);
      if (Math.abs(h) > Math.abs(bytes[i + 3] - 128))
        bytes[i + 3] = 128 + Math.round(h);
    }
}

// Bake a periodic height field once. Long joints change bearing in steps,
// narrow to pinches and split off shorter hairlines. RGB hold cut depth,
// light occlusion and the exposed lip. Alpha stores signed pocket relief.
function fractureMap() {
  const n = 1024;
  const random = generator(69471);
  const profile = new Float32Array(n * n);
  const depth = new Float32Array(n * n);
  function cut(x, y, radius, strength) {
    const inv = 1 / (radius * radius);
    for (let j = Math.ceil(y - radius); j <= y + radius; j++) {
      const row = (j & (n - 1)) * n;
      for (let i = Math.ceil(x - radius); i <= x + radius; i++) {
        const k = row + (i & (n - 1));
        const f = 1 - ((i - x) ** 2 + (j - y) ** 2) * inv;
        if (f <= 0) continue;
        profile[k] = Math.max(profile[k], f);
        depth[k] = Math.max(depth[k], f * f * strength);
      }
    }
  }
  function joint(x, y, bearing, length, width, branch) {
    let heading = bearing;
    let opening = 0.8;
    for (let i = 0; i < length; i++) {
      if (random() < 0.12) heading = bearing + (random() - 0.5) * 1.68;
      const t = i / length;
      opening = Math.min(
        1.28,
        Math.max(0.24, opening + (random() - 0.5) * 0.22),
      );
      const end = Math.min(1, (1 - t) * 6, branch ? 1 : t * 6);
      const radius = width * opening * end;
      if (radius > 0.45) {
        cut(x, y, radius, Math.min(1, radius * 0.12) * end);
        if (!branch && random() < 0.015)
          joint(
            x,
            y,
            heading + (random() < 0.5 ? 1 : -1) * (0.58 + random()),
            19 + random() * 143,
            width * 0.43,
            true,
          );
      }
      x += Math.cos(heading) + (random() - 0.5) * 1.4;
      y += Math.sin(heading) + (random() - 0.5) * 1.4;
    }
  }
  // A few broken families of parallel joints leave broad uncut faces.
  // Independent start points and an opposing strike at the end keep the
  // tile from reading like an evenly spread network of black lines.
  for (let i = 0; i < 49; i++)
    joint(
      random() * n,
      random() * n,
      (i % 3 === 0 ? 1.94 : 0.42) + (random() - 0.5) * 0.49 + (i % 2) * Math.PI,
      58 + random() ** 2 * 422,
      3.6 + random() ** 2 * 14,
      false,
    );
  // Small pockets left by boring organisms cluster on patches of stone.
  for (let i = 0; i < 670; i++) {
    const x = random() * n,
      y = random() * n;
    for (let j = 0; j < 8; j++)
      cut(
        x + random() * 19,
        y + random() * 11,
        1.1 + random() ** 2 * 2.5,
        0.05 + random() * 0.18,
      );
  }
  const bytes = new Uint8Array(n * n * 4);
  for (let i = 0; i < profile.length; i++) {
    const f = profile[i],
      d = depth[i];
    bytes[4 * i] = 255 * d;
    // Occlusion is confined to the floor of the joint. The shoulders
    // continue to receive sidelight from the diver's hand lamp.
    bytes[4 * i + 1] = 255 * d * (0.19 + 0.81 * f ** 6);
    bytes[4 * i + 2] =
      255 *
      Math.max(0, 1 - Math.abs(f - 0.32) * 3.13) *
      (0.48 + 0.52 * Math.min(1, d * 13));
    bytes[4 * i + 3] = 128;
  }
  // Cluster uneven bores along patches of exposed rock. A dark centre,
  // scalloped inside wall and raised rim share one channel. Encoding
  // neutral height as 128 keeps the relief smooth in distant mip levels.
  for (let c = 0; c < 480; c++) {
    const x = n * random(),
      y = n * random();
    const scale = 0.45 + 0.75 * random();
    const slant = (random() - 0.5) * 0.9;
    // In a few patches broad, fluted growth surrounds the narrow bores.
    // Use a wider shoulder on those mouths so it survives minification.
    const fluted = c % 4 === 0;
    // Where softer grains have broken out of a vein, the scars follow
    // its strike. Vary the length and truncate one edge into a chipped
    // shelf instead of embossing another complete ring around every pit.
    const chipped = !fluted && c % 3 !== 0;
    const strike = (c % 2 ? 1.94 : 0.42) + slant;
    const along = Math.cos(strike),
      across = Math.sin(strike);
    for (let k = 0; k < 7; k++) {
      const u = x + (random() - 0.5) * 55;
      const v = y + (random() - 0.5) * 31;
      const radius = (1.7 + 7 * random() ** 2) * scale * (fluted ? 1.58 : 1);
      const elongation = chipped ? 1.12 + 0.66 * Math.abs(slant) : 1;
      const span = Math.ceil(radius * 1.85 * elongation);
      const inv = 1 / radius;
      for (let j = Math.ceil(v - span); j <= v + span; j++) {
        const row = (j & (n - 1)) * n;
        const dy = (j - v) * inv;
        for (let i = Math.ceil(u - span); i <= u + span; i++) {
          const x0 = (i - u) * inv;
          const dx = chipped
            ? (x0 * along + dy * across) / elongation
            : x0 + slant * dy;
          const y0 = chipped
            ? (dy * along - x0 * across) * (1.5 + 0.36 * Math.sin(v))
            : dy;
          if (Math.abs(dx) > 1.6 || Math.abs(y0) > 1.85) continue;
          const face = y0 + 0.34 * dx + 0.11 * dx * dx;
          let r2 = chipped
            ? Math.max(dx * dx, face * face, 0.72 * (dx - face) ** 2)
            : dx * dx + dy * dy * (1.14 + 0.42 * dx);
          if (r2 > 2.25) continue;
          // The rolled rim is thicker upstream and interrupted by fine
          // notches. The central well remains below the surrounding crust.
          const flute = Math.cos(8 * dx + u) * Math.sin(9 * y0 + v);
          r2 *= 1 + (chipped ? 0.31 : fluted ? 0.19 : 0.12) * flute;
          const pit =
            1 - T.MathUtils.smoothstep(r2, 0.05, fluted ? 0.58 : 0.81);
          const rim = fluted
            ? (1 - T.MathUtils.smoothstep(Math.abs(r2 - 0.66), 0.02, 0.46)) *
                (0.89 + 0.12 * dy + 0.17 * flute) +
              0.22 * (1 - T.MathUtils.smoothstep(r2, 0.82, 1.78))
            : 1 - T.MathUtils.smoothstep(Math.abs(r2 - 0.86), 0.03, 0.52);
          const index = 4 * (row + (i & (n - 1))) + 3;
          const broken = chipped
            ? T.MathUtils.smoothstep(face + 0.44 * flute, -0.62, 0.69)
            : 0.75 + 0.25 * Math.sin(u + 3 * y0 - 2 * dx);
          const shoulder = fluted ? 0.61 + 0.39 * broken : broken;
          const bump = Math.min(
            127,
            Math.round(96 * rim * shoulder - 124 * pit),
          );
          if (Math.abs(bump) > Math.abs(bytes[index] - 128))
            bytes[index] = 128 + bump;
        }
      }
    }
  }
  weatherStone(bytes, n);
  const map = new T.DataTexture(bytes, n, n);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

const layers = [
  veins,
  karst,
  tuff,
  chips,
  tile4,
  tile5,
  tile6,
  tile7,
  tile8,
  tile9,
  tile10,
  tile11,
];
export const substrate = {
  granite: 0,
  limestone: 1,
  tuff: 2,
  seamount: 2,
  rubble: 3,
  cleft: 4,
  garden: 5,
  grit: 6,
  silt: 7,
  thicket: 8,
  shaded: 9,
  amber: 9,
  pinnacle: 10,
  red: 10,
  rose: 9,
  violet: 11,
  terrace: 11,
};

// A profile supplies the base palette. Distinctive outcrops and deposits
// can override its detail tile without adding a sampler or a render pass.
const localTiles = {
  0: tubes,
  1: lettuce,
  2: feldspar,
  3: scour,
  4: islands,
  6: slabs,
  7: flutes,
  12: slabs,
  13: cups,
  15: rims,
  17: discs,
  19: scour,
  21: channels,
  23: honeycomb,
  24: feldspar,
  25: fragments,
  28: discs,
  29: cups,
  32: islands,
  36: channels,
  38: rims,
  39: fragments,
  40: shellCasts,
  41: lettuce,
  42: honeycomb,
  43: tubes,
  44: shellCasts,
  46: blocks,
  47: beds,
  48: channels,
  49: rims,
  50: beds,
  51: blocks,
  52: rims,
};
export function detailLayer(index) {
  return localTiles[index] ?? layers[substrate[reefProfile(index).bed]];
}

// Fine structures follow the local reef or deposit. A bed of fragments
// can be covered in calyces at one site and broken branch cores at another.
const microTiles = [
  spongeSiphons, // 0 · Richelieu Rock
  lamellarLines, // 1 · Koh Bon West Ridge
  brokenSpar, // 2 · Koh Tachai Pinnacle
  granitePockets, // 3 · Elephant Head Rock
  encrustingRings, // 4 · Hin Daeng
  septalFans, // 5 · Hin Muang
  quartzLaths, // 6 · Chumphon Pinnacle
  spongeCanals, // 7 · Sail Rock
  limestoneBores, // 8 · Shark Point
  ribbedHinges, // 9 · King Cruiser Wreck
  siltBurrows, // 10 · HTMS Chang
  oysterFlakes, // 11 · HTMS Sattakut
  algalMargins, // 12 · Southwest Pinnacle
  starCalyces, // 13 · White Rock
  crystalSeams, // 14 · Green Rock
  meanderGrooves, // 15 · Japanese Gardens
  lacePores, // 16 · Shark Island
  shellWhorls, // 17 · Aow Leuk
  hairlineChecks, // 18 · Hin Wong Pinnacle
  micaScales, // 19 · Laem Thian
  karstPins, // 20 · Koh Bida Nok
  rimstoneShelves, // 21 · Koh Bida Nai
  encrustingRings, // 22 · Anemone Reef
  barnaclePlates, // 23 · Koh Dok Mai
  micaScales, // 24 · Christmas Point
  starCalyces, // 25 · East of Eden
  granitePockets, // 26 · Boulder City
  crystalSeams, // 27 · Racha Noi South Tip
  pebbleSkins, // 28 · Koh Haa Lagoon
  chaliceFlutes, // 29 · Lak Siam
  limpetRibs, // 30 · Shark Fin Rock
  shellCrescents, // 31 · Koh Chan South Point
  spongeCanals, // 32 · Hin Phloeng
  ribbedHinges, // 33 · Koh Talu
  axialPolyps, // 34 · Hin Luk Bat
  lamellarLines, // 35 · Hin Raab South
  karstPins, // 36 · Koh Ngam Yai
  quartzLaths, // 37 · Hin Pae
  chaliceFlutes, // 38 · Losin Northwest
  branchCores, // 39 · Losin South
  shellCrescents, // 40 · Hardeep · SS Suddhadib
  septalFans, // 41 · Ran Ped
  limestoneBores, // 42 · Ran Gai
  lacePores, // 43 · Koh Rong Nang
  oysterFlakes, // 44 · Twin Ships · T94 & T95
  vesicleRims, // 45 · Los Islotes
  basaltShards, // 46 · El Bajo
  calciteSteps, // 47 · El Cantil
  spongeSiphons, // 48 · Miyaru Kandu
  branchCores, // 49 · Kandooma Thila
  septalFans, // 50 · The Cauldron
  vesicleRims, // 51 · Castle Rock
  calciteSteps, // 52 · Hammerhead Point
];
export function microLayer(index) {
  return microTiles[index] ?? microTiles[0];
}

export async function loadSurfaces(progress, loader = new T.TextureLoader()) {
  let ready = 0;
  const files = [rockUrl, sandUrl, normalUrl, corallineUrl];
  const [rock, sand, normal, coralline] = await Promise.all(
    files.map(async (url) => {
      const texture = await loader.loadAsync(url);
      progress?.(++ready, files.length);
      return texture;
    }),
  );
  const strata = new Map();
  const micro = new Map();
  async function prepareTile(cache, url) {
    const cached = cache.get(url);
    if (cached) {
      cache.delete(url);
      cache.set(url, cached);
      return;
    }
    const texture = await loader.loadAsync(url);
    texture.wrapS = texture.wrapT = T.RepeatWrapping;
    texture.anisotropy = 4;
    cache.set(url, texture);
    // Site changes are serialized. Keep the active site and five recently
    // visited tiles, separate from the four always-resident base maps.
    if (cache.size > 6) {
      const oldest = cache.keys().next().value;
      cache.get(oldest).dispose();
      cache.delete(oldest);
    }
  }
  async function prepare(index) {
    await Promise.all([
      prepareTile(strata, detailLayer(index)),
      prepareTile(micro, microLayer(index)),
    ]);
  }
  for (const map of [rock, sand, normal, coralline]) {
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.anisotropy = 4;
  }
  coralline.wrapS = coralline.wrapT = T.MirroredRepeatWrapping;
  return {
    rock,
    sand,
    normal,
    coralline,
    strata,
    micro,
    microAt: (index) => micro.get(microLayer(index)),
    prepare,
    fractures: fractureMap(),
    grains: seabedGrains(),
    shade: reefShade(),
  };
}

// Shared world-space coordinates lock the dark floor of a joint to its
// geometric recess. Bent bedding and intersecting cuts change with the site.
const faultField = `
  uniform vec4 rockJoints;
  uniform sampler2D stoneCuts;
  vec3 faultWarp(vec3 p){
    return p+.14*sin(p.yzx*.84+p.zxy*1.21);
  }
  // A second set of fractures crosses the bedding at an oblique angle.
  // The meandering gap pinches shut into several short, offset hairlines.
  vec2 crossJoint(vec3 p) {
    vec3 vein=vec3(rockJoints.z,.31-rockJoints.y,-rockJoints.x);
    float distortion=sin(dot(p,vec3(-2.7,1.3,3.8)))+.41*sin(dot(p,vec3(4.7,6.4,-3.1)));
    float course=dot(p,vein)*.81+.039*distortion+.007*sin(dot(p,vec3(15.3,-8.1,10.8)));
    float open=sin(dot(p,vec3(.8,2.7,1.9)))+.36*distortion;
    return vec2(abs(fract(course)-.5),smoothstep(-.81,.44,open));
  }
  vec2 bedding(vec3 p) {
    float across=dot(rockJoints.xyz,p)*.396+.09+.029*sin(dot(p,vec3(1.8,.83,1.22)));
    float s=sin(dot(p,vec3(1.1,-.48,.53)))+.59*sin(dot(p,vec3(.47,.83,-1.35)));
    return vec2(abs(fract(across)-.5), smoothstep(-1.1,.36,s));
  }
`;

// Project onto the three principal planes. The same rock stays continuous
// across shelves, overhangs and near-vertical walls without stretching UVs.
export function cover(material, images, ground = false, index) {
  const bed = reefProfile(index);
  const pigment = (hex) => new T.Color(hex);
  // Pitted crust and bare slabs respond differently to the same relief
  // field. Keep these settings uniform so programs can be shared on a
  // site change, including when switching countries in Battery Saver.
  const granite =
    index === 2 || ["granite", "cleft", "pinnacle"].includes(bed.bed);
  const volcanic = ["tuff", "seamount"].includes(bed.bed);
  const dip = (0.7 + index * 2.4) % (2 * Math.PI);
  const joints = new T.Vector4(
    Math.sin(dip),
    granite ? 0.32 : volcanic ? 0.51 : 0.84,
    Math.cos(dip),
    granite ? 0.158 : volcanic ? 0.2 : 0.238,
  );
  const loose = material.userData.looseStone;
  material.customProgramCacheKey = () =>
    ground
      ? "floor"
      : loose
        ? "loose-stone"
        : material.userData.rootShade
          ? "rooted-stone"
          : "stone";
  material.onBeforeCompile = (shader) => {
    // The wall field is baked after cover() is registered, when the
    // final colony transforms are known. Keep the other programs lean.
    const rooted = material.userData.rootShade;
    if (rooted) {
      shader.vertexShader =
        "attribute float rootShade; varying float wallContact;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nwallContact=rootShade;",
        );
      shader.fragmentShader =
        "varying float wallContact;\n" + shader.fragmentShader;
    }
    shader.uniforms.bareStone = { value: pigment(bed.stone) };
    shader.uniforms.crustTone = { value: pigment(bed.crust) };
    shader.uniforms.sediment = { value: pigment(bed.sand) };
    shader.uniforms.stratum = { value: images.strata.get(detailLayer(index)) };
    shader.uniforms.microTile = { value: images.microAt(index) };
    shader.uniforms.reefCover = { value: bed.cover };
    shader.uniforms.rockJoints = { value: joints };
    shader.uniforms.growthScale = {
      value: 0.67 + bed.cover * 0.43 + (index % 5) * 0.052,
    };
    shader.uniforms.looseDeposit = {
      value: [shellCasts, discs, fragments, tile6, tile7, tile8].includes(
        detailLayer(index),
      )
        ? 1
        : 0,
    };
    shader.uniforms.stonePhoto = { value: images.rock };
    shader.uniforms.stoneNormal = { value: images.normal };
    shader.uniforms.reefCrust = { value: images.coralline };
    shader.uniforms.encrusted = {
      value: material.userData.caveWall
        ? 1
        : material.userData.reefWall
          ? 0.61
          : 0,
    };
    shader.uniforms.carvedWall = {
      value:
        !!material.userData.graniteWall ||
        (index === 24 && !!material.userData.reefWall),
    };
    shader.uniforms.stoneCuts = { value: images.fractures };
    shader.uniforms.windowCrust = {
      value: index === 3 && !ground && !!material.userData.reefWall,
    };
    shader.uniforms.bedGrains = { value: images.grains };
    shader.uniforms.sandPhoto = { value: images.sand };
    if (loose) {
      // Both draws use the same centre and squared distance interval. The
      // sign picks opposing pixels, so overlap stays opaque even at a seam.
      shader.vertexShader =
        "attribute vec2 stoneBand; flat varying vec2 stoneFade;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          `
          #include <begin_vertex>
          stoneFade=vec2(0.);
          if(stoneBand.x!=0.){
            vec3 offset=instanceMatrix[3].xyz-cameraPosition;
            stoneFade.x=smoothstep(abs(stoneBand.x),stoneBand.y,dot(offset,offset));
            stoneFade.y=stoneBand.x;
          }
          `,
        );
      shader.fragmentShader =
        "flat varying vec2 stoneFade;\n" +
        shader.fragmentShader.replace(
          "#include <clipping_planes_fragment>",
          `
          #include <clipping_planes_fragment>
          if(stoneFade.y!=0.){
            float mask=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
            if(stoneFade.y>0. ? mask<stoneFade.x : mask>=stoneFade.x) discard;
          }
          `,
        );
    }
    if (ground) {
      shader.uniforms.colonyShade = { value: images.shade.map };
      shader.uniforms.shadeSpan = images.shade.span;
      shader.vertexShader =
        faultField +
        `
          attribute float rockAmount;
          attribute float refine;
          attribute float curvature;
          varying float stoneFactor;
          varying vec3 bedAnchor;
        ` +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          `
          #include <begin_vertex>
          bedAnchor=position;
          stoneFactor=rockAmount;
          if(refine>.5 && rockAmount>.01){
            // Ease in before the diver reaches the ledge. The moving
            // patch's stitched rim always stays outside the 4.4 m band.
            float reach=(1.-smoothstep(2.95,4.4,distance(cameraPosition,position)))
              *(1.-smoothstep(-.9,-.12,position.y))*rockAmount;
            if(reach>.001){
              vec3 p=faultWarp(position);
              vec2 line=bedding(p);
              vec3 dirs=normal*normal;
              dirs*=dirs;
              dirs/=max(.00001,dot(dirs,vec3(1.)));
              vec3 uvw=p*rockJoints.w;
              // Filter cuts to the mesh footprint. Finer pits and lips
              // are resolved separately in the fragment shader.
              vec4 cuts=textureLod(stoneCuts,uvw.yz,2.1)*dirs.x+
                textureLod(stoneCuts,uvw.xz,2.1)*dirs.y+
                textureLod(stoneCuts,uvw.xy,2.1)*dirs.z;
              float crack=line.y*(1.-smoothstep(.004,.044,line.x));
              float edge=line.y*(1.-smoothstep(.0,.028,abs(line.x-.046)));
              vec2 split=crossJoint(p);
              float slot=split.y*(1.-smoothstep(.009,.084,split.x));
              float rise=split.y*(1.-smoothstep(.004,.063,abs(split.x-.087)));
              float chip=sin(dot(p,vec3(15.1,7.7,-12.2)))*sin(dot(p,vec3(6.7,-17.3,-8.4)));
              float lift=.014*edge+.009*cuts.b+.011*rise+.011*chip+.027*(cuts.a-128./255.)
                -max(.098*crack,max(.071*cuts.r,.075*slot));
              lift=clamp(lift,-.103,.024);
              // The signed bend is zero along the stitched rim and at
              // every parent grid vertex. Limit it to 45 millimetres.
              transformed+=normalize(normal)*reach*(lift*.8+.045*curvature);
            }
          }
          `,
        );
    }
    shader.fragmentShader =
      `
      uniform vec3 bareStone;
      uniform vec3 crustTone;
      uniform vec3 sediment;
      uniform float reefCover;
      ${faultField}
      uniform float growthScale;
      uniform float looseDeposit;
      uniform sampler2D stratum;
      ${crustDetail}
      uniform sampler2D stonePhoto;
      uniform sampler2D stoneNormal;
      uniform sampler2D reefCrust;
      uniform float encrusted;
      uniform bool carvedWall;
      uniform bool windowCrust;
      uniform sampler2D sandPhoto;
      uniform sampler2D bedGrains;
      ${ground ? "varying float stoneFactor; varying vec3 bedAnchor; uniform sampler2D colonyShade; uniform float shadeSpan;" : ""}
      // Explicit gradients keep mip selection stable inside the close-up
      // distance check. Match the same planes as the original photographs.
      vec4 reefSample(sampler2D photo, vec3 p, vec3 dx, vec3 dy, vec3 weights){
        return textureGrad(photo,p.yz,dx.yz,dy.yz)*weights.x+
               textureGrad(photo,p.xz,dx.xz,dy.xz)*weights.y+
               textureGrad(photo,p.xy,dx.xy,dy.xy)*weights.z;
      }
      vec3 reefDetail(sampler2D photo, vec3 p, vec3 dx, vec3 dy, vec3 weights){
        return reefSample(photo,p,dx,dy,weights).rgb;
      }
    ` +
      shader.fragmentShader.replace(
        "#include <normal_fragment_maps>",
        `
      #include <normal_fragment_maps>
      vec3 axis=normalize(normal*mat3(viewMatrix));
      // The face can turn sharply below a rounded lip. Prefer the less
      // stretched projection on those faces without flattening smooth slopes.
      vec3 rockDx=dFdx(diveWorld), rockDy=dFdy(diveWorld);
      vec3 planeNormal=cross(rockDx,rockDy);
      planeNormal/=max(1.e-12,length(planeNormal));
      vec3 mixWeights=axis*axis;
      float fold=1.-smoothstep(.35,.83,abs(dot(planeNormal,axis)));
      mixWeights=mix(mixWeights,planeNormal*planeNormal,.82*fold);
      mixWeights*=mixWeights;
      mixWeights/=dot(mixWeights,vec3(1.));
      vec3 pos=diveWorld*.44;
      float blend=${ground ? "stoneFactor" : "1."};
      vec3 stone=texture2D(stonePhoto,pos.yz).rgb*mixWeights.x+
        texture2D(stonePhoto,pos.xz).rgb*mixWeights.y+
        texture2D(stonePhoto,pos.xy).rgb*mixWeights.z;
      vec3 slope=vec3(0.,texture2D(stoneNormal,pos.yz).rg-.5)*mixWeights.x;
      slope.xz+=(texture2D(stoneNormal,pos.xz).rg-.5)*mixWeights.y;
      slope.xy+=(texture2D(stoneNormal,pos.xy).rg-.5)*mixWeights.z;
      normal=normalize(mat3(viewMatrix)*(axis+slope*blend*1.65));
      vec3 sand=texture2D(sandPhoto,diveWorld.xz*.32).rgb;
      vec2 flowAxis=normalize(rockJoints.xz+vec2(.21,-.12));
      float run=dot(diveWorld.xz,flowAxis);
      float ripplePhase=run*17.4+2.1*sin(diveWorld.z*.95+diveWorld.x*.83)
          +.78*sin(run*3.1+diveWorld.z*2.8)+.45*sand.r;
      float ripple=sin(ripplePhase)+.27*sin(2.*ripplePhase+.63);
      vec3 gravel=sand*(.93+.08*ripple)*1.72;
      // Fine silt and pale coral rubble have different albedos. Keep
      // tonal information from the mesh, including the shoals at Hardeep.
      gravel*=clamp(sediment/vec3(.737,.638,.402),.42,1.52);
      vec3 coat=texture2D(diveNoise,pos.xz*.15+pos.y*.062).rgb;
      float coverage=smoothstep(.57,.68,coat.g*.65+stone.g*.32+coat.r*.12);
      vec3 algae=mix(vec3(1.58,.65,.72),vec3(1.68,1.37,1.29),smoothstep(.32,.6,coat.b));
      // Exposed ridges retain their mineral colour. On the shaded flanks
      // growth follows uneven seams at decimetre and metre scales.
      float slopeMask=1.-smoothstep(.27,.98,axis.y);
      vec3 surfacePatch=texture2D(diveNoise,pos.xz*.34+pos.y*vec2(.19,-.32)).rgb;
      float stain=smoothstep(.32,.73,coat.g*.48+stone.r*.21+surfacePatch.b*.31);
      float colonyMask=clamp(reefCover*(.47+.54*slopeMask+.56*stain),0.,1.);
      vec3 rockTone=mix(bareStone,crustTone,.69*colonyMask*stain);
      vec3 parent=diffuseColor.rgb;
      float value=dot(parent,vec3(.26,.61,.13));
      vec3 painted=mix(parent,rockTone*(.31+4.9*value),.77);
      vec3 rocky=painted*stone*stone*4.65*mix(vec3(1.),algae,.62*coverage);
      diffuseColor.rgb=mix(parent*gravel,rocky,blend);

      // Macro photographs of the ground can span only a few centimetres.
      // A second projection brings out mineral seams, coralline patches and
      // fragments of shell. Vary the orientation between the two scales.
      float viewRange=length(vViewPosition);
      float closeFade=1.-smoothstep(2.95,6.7,viewRange);
      float cutFade=blend*(1.-smoothstep(8.,21.,viewRange));
      float relief=.009*ripple*(1.-blend)*closeFade*smoothstep(.38,.72,coat.b);
      if(cutFade>0.){
        // Stagger joints across adjacent outcrops. Sharper plane weights
        // keep one connected seam across a slope instead of crossed lines.
        vec3 planes=mixWeights*mixWeights;
        planes/=dot(planes,vec3(1.));
        vec3 faultPos=faultWarp(${ground ? "bedAnchor" : "diveWorld"});
        float density=rockJoints.w;
        vec4 cuts=reefSample(stoneCuts,faultPos*density,rockDx*density,rockDy*density,planes);
        if(closeFade>.001 && cuts.r>.005){
          // View-dependent offset at the bottom of a joint. Sample
          // again along the viewing ray, keeping its raised edge fixed.
          vec3 sight=normalize(vViewPosition)*mat3(viewMatrix);
          float facing=dot(axis,sight);
          vec3 offset=(sight-axis*facing)*(.038*closeFade*cuts.r/max(.32,abs(facing)));
          vec4 floorCuts=reefSample(stoneCuts,(faultPos-offset)*density,rockDx*density,rockDy*density,planes);
          float inset=min(cuts.r,floorCuts.r);
          cuts.g*=.44+.56*smoothstep(.04,.68,inset);
          cuts.b+=.42*max(0.,cuts.r-floorCuts.r);
          cuts.r=mix(cuts.r,inset,.62);
        }
        // Single extra sampler per material. Red gives local height, green
        // holds pits and occlusion, blue carries fine mineral variation.
        vec3 mineral=reefDetail(stratum,faultPos*.63,rockDx*.63,rockDy*.63,planes)-.5;
        diffuseColor.rgb*=max(.38,1.+cutFade*(mineral.r*.83-mineral.g*.55+.48*mineral.b));
        // Broad joints line up across adjacent blocks. Variation in the
        // rock and mineral fields breaks up the exposed borders. Widen
        // the filter with pixel footprint to avoid glitter at grazing angles.
        vec2 line=bedding(faultPos);
        float split=abs(line.x+.016*mineral.b+.012*(stone.g-.46));
        float width=.014+.031*surfacePatch.b;
        float pixel=min(.14,.4*max(length(rockDx),length(rockDy)));
        float exposure=line.y*(.62+.38*smoothstep(.23,.59,.66*coat.b+.34*surfacePatch.g))
          *(1.-smoothstep(.02,.11,pixel));
        float seam=exposure*(1.-smoothstep(.001,width+pixel,split));
        float ledge=exposure*(1.-smoothstep(0.,.014+pixel,abs(split-width)));
        vec2 crossLine=crossJoint(faultPos);
        float gap=abs(crossLine.x+.019*mineral.g+.017*(stone.b-.49));
        float worn=.022+.044*surfacePatch.g;
        float visible=crossLine.y*(1.-smoothstep(.012,.078,pixel));
        float slot=visible*(1.-smoothstep(.001,worn+1.8*pixel,gap));
        float ridgeLine=visible*(1.-smoothstep(.001,.032+pixel,abs(gap-worn-.011)));
        seam=max(seam,.93*slot);
        ledge=max(ledge,.81*ridgeLine);
        // Channels erode unevenly. The incision, its chipped shoulder and
        // the narrow shadow at the back share the same relief. Subpixel
        // cracks fade away before adjacent joints merge into thick stripes.
        float erosion=clamp(.74+.56*mineral.g-.44*mineral.r+.55*(stone.r-.46),.26,1.);
        float lip=cuts.b*smoothstep(.22,.65,stone.r+.2*coat.b)+.71*ledge;
        float fracture=max(cuts.r,seam);
        float shade=cutFade*erosion*max(cuts.g,seam*seam)*(1.-smoothstep(.008,.055,pixel));
        float flank=fracture*(1.-shade)*cutFade;
        diffuseColor.rgb*=mix(vec3(1.),vec3(.43,.51,.53),shade);
        diffuseColor.rgb*=vec3(1.)+lip*cutFade*vec3(.29,.27,.22)-flank*vec3(.18,.14,.1);
        relief+=cutFade*(.009*lip+.010*mineral.r-.005*mineral.g
          -(.026+.039*erosion)*fracture);
        // High light and shade contrast in pitted limestone. Keep exposed
        // stone on the less colonized faces of the reef.
        float band=coat.b*.34+coat.r*.38+stone.g*.29;
        float waterMask=1.-smoothstep(-1.35,-.04,diveWorld.y);
        float island=smoothstep(.38,.65,band+.12*(surfacePatch.g-.5));
        float bio=waterMask*cutFade*mix(min(1.,colonyMask*(.24+1.08*island)),.93,max(.0,encrusted*.92));
        if(carvedWall) {
          // Keep islands of bare granite. Vary the ragged edges of the
          // crust at a much smaller scale than the exposed flanks.
          float settlement=.47*stone.g+.23*stone.r+.22*crustTone.r+.09*mineral.b;
          float edge=settlement+.071*flank+.06*slopeMask;
          float patchCover=smoothstep(.355,.534,edge);
          bio=mix(bio,waterMask*cutFade*patchCover,.52);
          relief+=cutFade*.003*patchCover;
        }
        if(bio>.008){
          // Different face scale and exposure at the same viewing distance.
          float tile=growthScale;
          vec3 colony=diveWorld*tile+.095*sin(diveWorld.zxy*1.63+diveWorld.yzx*.64);
          vec3 growth=reefDetail(reefCrust,colony,rockDx*tile,rockDy*tile,planes);
          float cavity=dot(growth,vec3(.42,.49,.09));
          float light=mix(.32+.46*stone.r,.91+.33*stone.g,encrusted);
          vec3 mineralBase=diffuseColor.rgb;
          vec3 bloom=growth*growth*light*(.62+.47*stone.r);
          bloom*=mix(vec3(.56,.84,.85),vec3(1.24,.97,.96),smoothstep(.32,.62,band));
          // Preserve pale mouths and deep pores independently of pigment.
          float colored=smoothstep(.044,.29,max(growth.r,growth.b)-growth.g);
          bloom*=mix(vec3(1.),.45+crustTone*2.8,.67*colored);
          bloom*=mix(1.,.53,shade);
          diffuseColor.rgb=mix(mineralBase,bloom,bio);
          if(windowCrust) {
            // The patches on the two lips of the Elephant Head opening
            // break up at the same scale as the surrounding encrustation.
            vec3 q=diveWorld-vec3(0.,-18.,1.);
            float edge=(1.-smoothstep(2.55,3.95,length(q.xy)))*
                       (1.-smoothstep(2.18,2.75,abs(q.z)));
            float pigment=smoothstep(.43,.60,.38*cavity+.29*surfacePatch.g+.23*coat.r+.27*growth.r);
            vec3 warm=mix(vec3(.47,.047,.021),vec3(.63,.21,.03),smoothstep(.4,.61,band+.12*(growth.g-.5)));
            diffuseColor.rgb=mix(diffuseColor.rgb,warm*(.17+1.7*cavity*cavity)*(1.-.65*shade),edge*pigment*bio*.88);
          }
          // Raised rims around crusts. Erosion follows the parent stone,
          // leaving bare islands inside the same encrusted face.
          float margin=cavity+.32*surfacePatch.g+.19*coat.r;
          float lichen=smoothstep(.49,.59,margin);
          float ridge=1.-smoothstep(.006,.052,abs(margin-.54));
          diffuseColor.rgb*=1.+bio*(.29*ridge-.37*(1.-lichen)+.25*(stone.g-.35));
          diffuseColor.rgb+=bio*ridge*crustTone*.14;
          relief+=bio*((cavity-.4)*.0049+.0013*ridge+.0023*lichen);
        }
        // Even a bright torch cannot fill the deep interior of a crack.
        // Retain the narrow core after mixing in the encrusting organisms.
        float throat=smoothstep(.49,.99,shade);
        // The substrate showing through ledges is in shade. Leave dry
        // faces, outlying stones and pale sand at their original exposure.
        float recess=waterMask*cutFade*slopeMask*(.36+.58*reefCover);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.23,.32,.38),recess);
        diffuseColor.rgb*=1.-.36*throat;
        // The rim of a bore catches the hand light while the centre
        // retains ambient occlusion. The same texture read supplies both
        // the metre-scale fracture and this centimetre-scale relief.
        // Strip the pale lip off a worn face before shading its cavity.
        // Salt-and-pepper mineral grain shows through denuded walls.
        float exposurePatch=smoothstep(.30,.66,.47*surfacePatch.b+.32*stone.g+.21*coat.b+.31*mineral.r);
        float wear=mix(.18,.76,smoothstep(.16,.24,density));
        float pocketMask=mix(wear,1.,exposurePatch);
        float mouth=cuts.a-128./255.;
        mouth*=mix(sqrt(pocketMask),pocketMask,smoothstep(-.05,.12,mouth));
        float bore=mouth*waterMask*cutFade*
          (1.-smoothstep(2.5,9.,viewRange))*(.46+.69*colonyMask);
        // Concentrate pigment where growth reaches a lip. Sheltered
        // faces keep their local crust colour, mineral faces stay bare.
        float flush=bio*smoothstep(.08,.39,mouth)*(1.-shade);
        vec3 rimTone=mix(bareStone,crustTone,colonyMask);
        diffuseColor.rgb*=1.+min(bore,0.)*1.19+max(bore,0.)*.53;
        diffuseColor.rgb+=max(bore,0.)*(rimTone*.57+
          flush*mix(crustTone,vec3(.98,.53,.19),island*.61)*1.6);
        relief+=bore*(.018+.013*flush);
        // At touching distance the mineral seams split into flecks with
        // bright fractured facets on one edge and darker grains below.
        float crisp=closeFade*cutFade*(1.-smoothstep(.0015,.008,pixel));
        float lattice=1.-pocketMask;
        float chips=smoothstep(.06,.31,mineral.b-mineral.g+.42*mineral.r);
        float sockets=smoothstep(.05,.36,mineral.g-mineral.r);
        float facets=crisp*(.48+.6*lattice)*(chips-.82*sockets);
        diffuseColor.rgb*=1.+vec3(.49,.52,.56)*facets;
        relief+=.0031*facets;
      }
      if(closeFade>0.){
        vec3 crystal=reefDetail(stonePhoto,diveWorld.zxy*5.8,rockDx.zxy*7.1,rockDy.zxy*7.1,mixWeights.zxy);
        vec3 grains=reefDetail(sandPhoto,diveWorld.yzx*14.3,rockDx.yzx*17.5,rockDy.yzx*17.5,mixWeights.yzx);
        float mineral=crystal.g-.435;
        float grit=grains.g-.46;
        if(looseDeposit>.5 && blend<.99) {
          vec2 fragment=textureGrad(stratum,diveWorld.xz*.63,rockDx.xz*.63,rockDy.xz*.63).rg-.5;
          float deposit=(fragment.r-.65*fragment.g)*(1.-blend);
          grit+=.55*deposit;
          relief+=closeFade*.006*deposit;
        }
        float shell=smoothstep(.52,.68,grains.g)*smoothstep(.31,.56,crystal.r);
        float crust=smoothstep(.115,.205,crystal.r-crystal.b)*(.27+.73*coverage);
        vec3 rockDetail=vec3(1.+1.03*mineral+.59*grit)+shell*vec3(.27,.25,.21);
        rockDetail*=mix(vec3(1.),vec3(1.18,.89,.96),crust);
        vec3 sandDetail=vec3(1.+1.51*grit+.41*mineral)+shell*vec3(.18,.15,.12);
        diffuseColor.rgb*=mix(vec3(1.),clamp(mix(sandDetail,rockDetail,blend),.49,1.61),closeFade);
        relief+=closeFade*(mix(.00012,.00058,blend)*mineral+
                         mix(.00036,.00014,blend)*grit+.000056*shell+.000076*crust);
        // A handspan of local relief beneath the surface. Sample only
        // within reach of the camera, with explicit gradients across
        // plane changes to keep fine ridges from shimmering on approach.
        float submerged=1.-smoothstep(-.65,-.06,diveWorld.y);
        float microFade=submerged*(1.-smoothstep(1.25,3.7,viewRange));
        if(microFade>.001){
          vec3 grainPos=grainCoords(diveWorld);
          vec4 detail=reefSample(bedGrains,grainPos,rockDx*1.09,rockDy*1.09,mixWeights);
          float loose=microFade*(1.-blend)*smoothstep(.24,.53,surfacePatch.r+.12*looseDeposit);
          float fragmentTone=detail.g-128./255.;
          diffuseColor.rgb*=1.+loose*(fragmentTone*1.17+detail.r*.25);
          relief+=loose*(detail.r*.006+fragmentTone*.0014);
          // Fluted encrustations occur in patches, leaving exposed ledges
          // between them. Occluded centres stay dark under a torch.
          float habitat=smoothstep(.35,.63,coat.r*.49+surfacePatch.b*.51+.17*reefCover);
          float colonies=habitat*(.55+.45*colonyMask);
          vec3 point=poreCoords(diveWorld);
          vec3 structure=reefDetail(microTile,point,rockDx*4.17,rockDy*4.17,mixWeights);
          float footprint=max(length(rockDx),length(rockDy));
          relief+=rockSkin(diffuseColor.rgb,detail,structure,crustTone,
                           colonies,footprint,blend*microFade);
          float height=structure.r-.50;
          float pores=structure.g-.46;
          float grainsTone=structure.b-.50;
          float amount=microFade*mix(.24,.92,looseDeposit)*(1.-blend);
          float shadow=clamp(.78*height-.58*pores+.35*grainsTone,-.46,.53);
          diffuseColor.rgb*=1.+amount*shadow;
          relief+=amount*(.00155*height-.00065*pores+.00023*grainsTone);
        }
      }
      ${
        ground
          ? `
        // Sample the undisplaced floor so the contact does not swim when
        // the fine mesh follows the camera. Grain and light remain visible.
        float shadeAtRoot=texture2D(colonyShade,bedAnchor.xz/shadeSpan+.5).r;
        diffuseColor.rgb*=1.-vec3(.79,.74,.67)*shadeAtRoot;
      `
          : `
        // Keep baked contact shade visible through the thin live crust.
        diffuseColor.rgb*=mix(1.,.42+.58*smoothstep(.012,.152,value),encrusted);
        if(carvedWall){
          // Read the baked joint darkness before the projected crust
          // replaces it. The hand light still catches the exposed ridges.
          float shadeAtJoint=dot(vColor.rgb,vec3(.24,.64,.12));
          float occlusion=1.-smoothstep(.012,.118,shadeAtJoint);
          diffuseColor.rgb*=mix(vec3(1.),vec3(.18,.24,.29),occlusion);
        }
      `
      }
      ${rooted ? "diffuseColor.rgb*=1.-vec3(.82,.78,.71)*wallContact;" : ""}
      // The same pits and flecks catch the light. Compute the derivative
      // before branching so distant rock skips the tangent reconstruction.
      vec2 ridges=vec2(dFdx(relief),dFdy(relief));
      if(closeFade+cutFade>0.){
        vec3 tx=cross(rockDy,axis), ty=cross(axis,rockDx);
        float area=dot(rockDx,tx);
        vec3 perturb=(tx*ridges.x+ty*ridges.y)*sign(area)/max(1.e-12,abs(area));
        // Limit the magnitude rather than clipping each component.
        // This preserves the direction of a lit rim at grazing angles.
        perturb*=inversesqrt(1.+1.95*dot(perturb,perturb));
        // A sub-millimetre screen footprint can otherwise turn a small
        // variation in pore height into a near-vertical normal.
        float strength=mix(.49,.92,smoothstep(.0008,.006,max(length(rockDx),length(rockDy))));
        normal=normalize(normal-mat3(viewMatrix)*perturb*strength);
      }
    `,
      );
  };
}
