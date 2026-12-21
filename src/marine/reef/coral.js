import { bakeBranchShade } from "./branch-shade.js";
import { cupGeometry, feedCups } from "./forms/orange-cup-coral.js";
import { plumeSkin, plumeTexture } from "./soft-tissue.js";
import { fillReef } from "./juvenile-colonies.js";
import { magnificentBed } from "./forms/carpet-anemone.js";
import { fireCoral } from "./forms/fire-coral.js";
import { blackCoral, southernThicket } from "./forms/black-coral.js";
import { reefContact } from "../../controls/reef-contact.js";
import { coralSpecies } from "./coral-species.js";
import { montipora } from "./forms/montipora-shelves.js";
import { galaxea } from "./forms/galaxea.js";
import {
  mushroom,
  cabbage,
  honeycombDome,
  cauliflower,
  poritesHelmet,
  pavona,
  platygyra,
  regionalMesh,
  regionalForms,
  radialSepta,
  domeCups,
} from "./hard-corals.js";
import { wallGrowth } from "./wall-growth.js";
import { encrustingSponge } from "./forms/encrusting-sponge.js";
import { localGrowth, reefProfile, separateCrowns } from "./reef-profiles.js";
import { growth, softColors, anemoneBeds, localPalettes } from "./habitats.js";
import {
  TAU,
  up,
  point,
  colonyMesh,
  softCoral,
  fanTexture,
  seaFan,
  staghorn,
  antlers,
  tableAcropora,
  tubeSponge,
  plateCoral,
  carpetTexture,
  anemone,
  seaWhip,
  boulderCoral,
  lobes,
  fingers,
  leather,
  scrolls,
  urchin,
  polypTexture,
  species,
} from "./colony-models.js";
import * as THREE from "three";
import { generator } from "../../environment/terrain.js";

// Thai Scuba's Suddhadib gallery describes light banks of broken shell
// and coral shaped by the current. Jomtien Dive Center describes the
// detached plating. Exact banks, fragments and growth are illustrative.
// https://thai-scuba.com/wp/project/suddhadib-3d-gallery/
// https://jomtiendivecenter.com/hardeep-wreck/
function hardeepBottom(scene, floor, colonies) {
  const random = generator(1945);
  const { sin, cos, abs } = Math;
  function clearance(x, z) {
    return Math.max(-x - 3.5, x - 8.1, abs(z) - 35);
  }
  function open(x, z) {
    if (clearance(x, z) < 1) return false;
    if (x > 6 && x < 16 && z > -1 && z < 8) return false;
    if (x > 5 && x < 19 && z > -28 && z < -19) return false;
    return true;
  }
  function shoal(x, z) {
    const edge = THREE.MathUtils.smoothstep(clearance(x, z), 0.25, 2.5);
    const limit =
      1 -
      THREE.MathUtils.smoothstep(
        Math.max(abs(x) / 19.5, abs(z) / 39.5),
        0.72,
        1,
      );
    const phase =
      0.95 * x + 0.28 * z + 1.18 * sin(z * 0.45) + 0.66 * sin(x * 1.15);
    return (
      edge *
      limit *
      (0.044 + 0.127 * (0.5 + 0.5 * cos(phase)) ** 3 + 0.022 * sin(phase * 3.9))
    );
  }
  // Low relief stays inside the flat, protected part of the terrain,
  // tapering to zero beneath the hull and at the edges of the sand.
  for (const mesh of scene.children) {
    const a = mesh.geometry?.attributes;
    if (!a?.rockAmount) continue;
    const { position, color, normal } = a;
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i),
        z = position.getZ(i);
      if (abs(x) > 20 || abs(z) > 40) continue;
      const h = shoal(x, z);
      const ridge =
        1 +
        0.11 * sin(0.92 * x + 0.8 * z + sin(z)) +
        0.057 * cos(3.7 * x - 0.6 * z);
      const shade =
        (0.54 + 0.46 * THREE.MathUtils.smoothstep(clearance(x, z), -2, 3)) *
        ridge;
      const chalk = (h / 0.2) * shade;
      color.setXYZ(
        i,
        0.62 * shade + 0.24 * chalk,
        0.57 * shade + 0.243 * chalk,
        0.445 * shade + 0.254 * chalk,
      );
      if (!h) continue;
      const slope = point(
        shoal(x - 0.16, z) - shoal(x + 0.16, z),
        0.32,
        shoal(x, z - 0.16) - shoal(x, z + 0.16),
      ).normalize();
      position.setY(i, position.getY(i) + h);
      normal.setXYZ(i, slope.x, slope.y, slope.z);
    }
    mesh.geometry.computeBoundingBox();
  }
  const obj = new THREE.Object3D(),
    c = new THREE.Color();
  function batch(geometry, count) {
    const mesh = new THREE.InstancedMesh(
      geometry,
      new THREE.MeshLambertMaterial({
        side: THREE.DoubleSide,
        vertexColors: !!geometry.attributes.color,
      }),
      count,
    );
    mesh.count = 0;
    scene.add(mesh);
    return mesh;
  }
  // Tiny shell chips settle in loose trails. The larger, irregular pieces
  // are rusted iron protruding just above the sand and carrying sponges.
  const grit = batch(new THREE.OctahedronGeometry(1), 4300);
  const plate = new THREE.BoxGeometry(1, 1, 1, 5, 1, 4);
  const corners = plate.attributes.position;
  const stains = [];
  // Buckle the ends and notch the corroded edges. Equal corner positions
  // on neighbouring box faces get the same offset, keeping the sides shut.
  for (let i = 0; i < corners.count; i++) {
    const x = corners.getX(i),
      y = corners.getY(i),
      z = corners.getZ(i);
    const wear = sin(x * 13.3 + z * 8.4) * cos(z * 6.4 - x * 11);
    const light = 0.64 + 0.28 * wear + 0.21 * cos(z * 12);
    corners.setXYZ(
      i,
      x * (1 + 0.31 * wear),
      y * 0.52 + wear * 0.18 + 0.85 * z * z,
      z * (1 + 0.34 * wear),
    );
    stains.push(light * 1.14, light, light * 0.93);
  }
  plate.setAttribute("color", new THREE.Float32BufferAttribute(stains, 3));
  plate.computeVertexNormals();
  const fragments = batch(plate, 84);
  function stamp(mesh, color, x, y, z, w, h, d, tilt) {
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    obj.rotation.set(
      (random() - 0.5) * tilt,
      random() * TAU,
      (random() - 0.5) * tilt,
    );
    obj.updateMatrix();
    mesh.setMatrixAt(mesh.count, obj.matrix);
    mesh.setColorAt(
      mesh.count++,
      c.setHex(color).multiplyScalar(0.72 + 0.53 * random()),
    );
  }
  for (let i = 0; i < 170; i++) {
    const x = (random() - 0.5) * 36,
      z = (random() - 0.5) * 76;
    if (!open(x, z)) continue;
    for (let j = 0; j < 14; j++) {
      const px = x + (random() - 0.5) * 2.1,
        pz = z + (random() - 0.5) * 0.76;
      const y = floor(px, pz) + shoal(px, pz);
      const r = 0.021 + random() ** 2 * 0.079;
      stamp(
        grit,
        [0xe4d9c2, 0xcbbaa6, 0x665d51, 0xab9780][j % 4],
        px,
        y + 0.005,
        pz,
        r,
        r * 0.285,
        r * (0.4 + random()),
        0.68,
      );
    }
  }
  for (let i = 0; i < 84; i++) {
    const x = i % 3 === 0 ? -5.3 - random() * 5.2 : 9.6 + random() * 6.7;
    const z = (random() - 0.5) * 71;
    if (!open(x, z)) continue;
    const y = floor(x, z) + shoal(x, z);
    const width = i % 4 === 0 ? 0.11 : 0.23 + random() * 0.52;
    const length = 0.38 + random() ** 2 * (i % 4 === 0 ? 1.69 : 1.07);
    stamp(
      fragments,
      [0x99563a, 0x83593b, 0x837f68][i % 3],
      x,
      y + 0.015,
      z,
      width,
      0.078,
      length,
      0.19,
    );
    // Shell, oxide and coral fragments collect against the broken edges.
    for (let j = 0; j < 19; j++) {
      const a = random() * TAU,
        r = 0.19 + random() * 0.46;
      const px = x + cos(a) * r,
        pz = z + sin(a) * r;
      const size = 0.06 + 0.123 * random() ** 2;
      stamp(
        grit,
        [0x77634f, 0x9e835f, 0x78442d, 0xd9d0af][j % 4],
        px,
        floor(px, pz) + shoal(px, pz) + 0.021,
        pz,
        size,
        0.042 + random() * 0.041,
        size * 0.57,
        0.51,
      );
    }
    // Sparse patches stay low enough to leave the swim routes unobstructed.
    const speciesIndex = [3, 6, 0, 3, 7, 6][i % 6];
    const scale =
      speciesIndex === 7
        ? 0.31 + random() * 0.23
        : speciesIndex === 6
          ? 0.52 + random() * 0.35
          : 0.24 + random() * 0.41;
    const p = point(x, y + 0.044, z);
    const rot = new THREE.Quaternion().setFromAxisAngle(up, random() * TAU);
    const transform = new THREE.Matrix4().compose(
      p,
      rot,
      point(scale, scale, scale),
    );
    const palette = localPalettes[40][speciesIndex] ?? species[speciesIndex][1];
    const tint = new THREE.Color(
      palette[Math.floor(random() * palette.length)],
    );
    colonies.push({ p, transform, tint, scale, speciesIndex, distance: 0 });
  }
}

// Yucharoen et al. (2020), doi:10.3389/fmars.2020.00130. High Acropora
// cover on south/west transects, lower cover and large Porites colonies
// on the exposed east. The channels and individual colonies are simulated.
function losinForest(scene, site, floor, random) {
  const colonies = [];
  const northwest = site.index === 38;
  const east = northwest ? 48 : 0;
  const south = northwest ? 54 : -61;
  const palette = {
    1: [0xb58645, 0xaf7852],
    2: [0xa58b5b, 0x8a724e, 0xa99266, 0x90815e, 0xb1946b, 0x9c835d, 0x93836d],
    4: [0xb19975, 0x8e8858, 0xb3a379, 0xbca577],
    8: [0xb99b51, 0xa68b4d, 0x91914f, 0xc5ae75],
  };
  const space = northwest ? 1.18 : 1.36;
  const { sin, cos } = Math;
  const channel = (x, z) => {
    // Register gaps in both scenes to the islet rather than the camera.
    x -= east;
    z -= south;
    return (
      sin(x * 0.16 + 0.79 * sin(z * 0.21)) +
      cos(z * 0.139 - x * 0.063) +
      0.42 * cos(0.4 * x + 0.29 * z)
    );
  };
  const smooth = THREE.MathUtils.smoothstep;
  // The same envelope controls colony gaps and sediment on gentle slopes.
  for (const mesh of scene.children) {
    const attributes = mesh.geometry?.attributes;
    if (!attributes?.rockAmount) continue;
    const { rockAmount, position, normal, color } = attributes;
    for (let i = 0; i < position.count; i++) {
      if (normal.getY(i) < 0.72 || rockAmount.getX(i) < 0.01) continue;
      const cover = channel(position.getX(i), position.getZ(i));
      const sand = Math.max(
        smooth(cover, 1.93, 2.16),
        smooth(-position.getY(i), 28.5, 34),
      );
      if (!sand) continue;
      rockAmount.setX(i, rockAmount.getX(i) * (1 - sand));
      const lift = 1 + 1.27 * sand;
      color.setXYZ(
        i,
        color.getX(i) * lift,
        color.getY(i) * lift,
        color.getZ(i) * lift,
      );
    }
  }
  const entry = point(site.spawn[0], -site.spawn[1], site.spawn[2]);
  for (
    let row = 0, z = -site.radius;
    z < site.radius;
    row++, z += space * 0.867
  ) {
    for (let x = -site.radius; x < site.radius; x += space) {
      const px = x + space * ((row % 2) * 0.5 + (random() - 0.5) * 0.7);
      const pz = z + space * (random() - 0.5) * 0.66;
      if (px * px + pz * pz > site.radius * site.radius) continue;
      const y = floor(px, pz);
      if (y > -5.8 || y < -33 || !floor.rock(px, pz)) continue;
      // DMCR 2020, pp. 4–6. The highest rock has scattered colonies,
      // with dense Acropora deeper on the south and west apron. These
      // probabilities control spacing, not measured percent cover.
      const west = east - px;
      const north = south - pz;
      const exposure = smooth(
        Math.max(-west, north - 0.72 * Math.max(west, 0)),
        4,
        32,
      );
      const shallow = 1 - smooth(-y, 6.7, 12.9);
      const deep = smooth(-y, 25, 33);
      const shoulder = 1 - smooth(-y, 11, 16);
      // Let winding channels interrupt otherwise uninterrupted branches.
      const gap = channel(px, pz);
      const density =
        (0.985 - exposure * 0.38) * (1 - 0.89 * shallow) * (1 - 0.91 * deep);
      if (gap > 2.07 || random() > density) continue;
      // Clusters of like colonies leave room for plates and massive
      // corals alongside the thickets after crown separation.
      const bank =
        sin(west * 0.22 + north * 0.094) +
        0.83 * cos(0.18 * north - 0.12 * west);
      const tableShelf = northwest && Math.hypot(west - 49, north - 36) < 8.5;
      const massive =
        (northwest ? 0.108 : 0.04) + 0.42 * exposure + 0.34 * shoulder;
      let speciesIndex;
      if (random() < 0.57 * smooth(-y, 23, 31)) speciesIndex = 1;
      else if (tableShelf && random() < 0.78) speciesIndex = 4;
      else if (bank < -1.44 || (shoulder > 0.6 && bank < -0.6))
        speciesIndex = 8;
      else if (bank > 1.45) speciesIndex = 4;
      else if (random() < massive) speciesIndex = 8;
      else speciesIndex = random() < (northwest ? 0.31 : 0.057) ? 4 : 2;
      const scale =
        speciesIndex === 1
          ? 1.04 + random() * 0.62
          : speciesIndex === 8
            ? 0.89 + random() * 1.18 + 0.28 * exposure
            : 1.51 + random() * 0.63 + 0.155 * cos(pz * 0.79 + px * 0.25);
      if (
        site.hookPoints?.some(([x, , z]) => Math.hypot(px - x, pz - z) < 1.55)
      )
        continue;
      const p = point(px, y, pz);
      if (p.distanceToSquared(entry) < 3.4) continue;
      const normal = point(
        floor(px - 0.2, pz) - floor(px + 0.2, pz),
        0.4,
        floor(px, pz - 0.2) - floor(px, pz + 0.2),
      ).normalize();
      const rotation = new THREE.Quaternion().setFromUnitVectors(
        up,
        normal.lerp(up, speciesIndex === 4 ? 0.71 : 0.43).normalize(),
      );
      rotation.multiply(
        new THREE.Quaternion().setFromAxisAngle(up, random() * TAU),
      );
      const dimensions = point(
        scale * (0.88 + random() * 0.293),
        scale *
          (speciesIndex === 2
            ? 0.54 + 0.27 * random()
            : 0.56 + 0.44 * random()),
        scale * (0.89 + random() * 0.225),
      );
      const transform = new THREE.Matrix4().compose(p, rotation, dimensions);
      const colors = palette[speciesIndex];
      const tint = new THREE.Color(
        colors[Math.floor(random() * colors.length)],
      ).multiplyScalar(0.8 + 0.28 * random() + 0.109 * bank);
      colonies.push({ p, transform, tint, scale, speciesIndex, distance: 0 });
    }
  }
  return colonies;
}

function growPatches(site, floor, random, local) {
  const zoneRoll = generator(7920 + site.index);
  const { pigments } = reefProfile(site.index);
  const colonies = [];
  const choose = (array) => array[Math.floor(random() * array.length)];
  const [density, typicalSize, ...weights] =
    growth[site.index] ?? growth[site.habitat] ?? growth[8];
  const spread = weights.flatMap((count, i) => Array(count).fill(i));
  const carpet = anemoneBeds[site.index];
  const wreck = (site.index >= 9 && site.index <= 11) || site.index === 40;
  // Large fans face out from the edge of the eastern garden at Richelieu
  // and the southern summit at Hin Wong. Coordinates are illustrative.
  const fanRoot =
    site.index === 0 ? [22.4, 23.7] : site.index === 18 ? [-4.25, 28] : null;
  function community(x, z, depth) {
    const { sin, cos } = Math;
    // Broad patches follow depth and exposure rather than changing species
    // abruptly at every sampling point.
    if (site.index === 4 || site.index === 5) {
      const garden = site.index === 4 ? [-22, 7] : [-25, 1];
      const distance = Math.hypot(x - garden[0], z - garden[1]);
      const cover =
        Math.cos(x * 0.51 + z * 0.22) +
        Math.sin(z * 0.66 - x * 0.19) +
        0.51 * Math.cos(depth * 0.84);
      // Both pinnacles also carry soft trees on the wall along the approach.
      const wall =
        site.index === 4
          ? Math.abs(x + 23 - 2.4 * sin(0.29 * z)) < 6 && z < 31 && z > 6
          : Math.abs(z - 6 + 2.1 * cos(0.3 * x)) < 6 && x > -51 && x < -22;
      if (wall && cover > -1.41 && random() < 0.81) return 0;
      if (distance < 5.5 || cover > 0.97) {
        if (random() < 0.76) return 0;
      } else if (cover < -0.32) {
        // Open rock between patches with isolated shelves and boulders.
        if (random() < 0.74) return -1;
        return site.index === 4 && random() < 0.57 ? 8 : 4;
      }
    }
    if (
      site.index === 27 &&
      x > 0 &&
      sin(x * 0.42 + z * 0.09) + cos(z * 0.26) > 0.18
    )
      return -1;
    if (
      site.index === 35 &&
      x < 0 &&
      depth < 11 &&
      sin(0.57 * x) + cos(0.26 * z) > 0.4
    )
      return 4;
    if (site.index === 30 && depth > 9 && sin(x + z * 0.88) > 0.88) return 6;
    if (site.index === 34 && depth < 11 && cos(0.45 * z - x * 0.3) > 0.16)
      return 4;
    if (site.index === 25 && z < -20 && depth < 15 && random() < 0.66) return 2;
    // Differentiate the soft coral on the bommie from hard coral
    // stairs along the slope. Fans occur near the lower edge.
    if (site.index === 25) {
      if (Math.hypot(x - 20, z + 2) < 8 && random() < 0.73)
        return depth < 15 ? 0 : 1;
      if (depth > 21 && random() < 0.62) return 1;
      if (depth > 10 && random() < 0.46) return 4;
    }
    if (site.index === 29) {
      if (depth < 6.5 && z < 58 && random() < 0.77) return 2;
      if (depth > 15 && random() < 0.79) return random() < 0.71 ? 1 : 3;
    }
    if (site.index === 26) {
      // Keep open granite on the exposed slopes and sparse fans and
      // whips on their flanks. The upper shelves retain hard corals.
      if (depth > 17 && sin(x * 0.6) + cos(0.54 * z) > 0.57) return -1;
      if (depth > 17 && random() < 0.62) return random() < 0.56 ? 1 : 7;
    }
    if (site.index === 27 && depth < 15 && random() < 0.42) return 5;
    if (site.index === 24 && depth < 14 && random() < 0.52) return 2;
    if (site.index === 21 && x < -15 && random() < 0.62)
      return random() < 0.55 ? 4 : 8;
    if (site.index === 23 && x > 0 && random() < 0.62)
      return random() < 0.54 ? 0 : 3;
    if (site.index === 22 && depth > 14 && random() < 0.64)
      return random() < 0.5 ? 1 : 3;
    if (site.index === 23 && x < 0 && random() < 0.67)
      return random() < 0.5 ? 4 : 8;
    if (site.index === 20 && x < 0 && random() < 0.58)
      return z < -10 ? 0 : random() < 0.69 ? 1 : 3;
    if (site.index === 28 && depth > 11 && random() < 0.72)
      return random() < 0.43 ? 1 : 0;
    return choose(spread);
  }
  const [sx, depth, sz] = site.spawn;
  const entry = point(sx, -depth, sz);
  function patch(x, z, bed = false, largeFan = false) {
    const depth = -floor(x, z);
    const hardCoralPatch =
      (site.index === 42 ||
        (site.index === 41 && (depth > 9.8 || (z < 7 && x > -30) || x > 10))) &&
      depth > 3 &&
      Math.sin(0.35 * x - 0.16 * z) + Math.cos(0.39 * z + x * 0.14) > 0.22;
    if (site.index === 41 && Math.abs(z + 7) < 2.6 && x > -44 && x < 18) return;
    if (hardCoralPatch && bed) return;
    const speciesIndex = largeFan
      ? 1
      : bed
        ? 5
        : local.zone(x, z, depth, community(x, z, depth), zoneRoll());
    if (speciesIndex < 0) return;
    if (
      fanRoot &&
      !largeFan &&
      Math.hypot(x - fanRoot[0], z - fanRoot[1]) <
        (speciesIndex === 1 ? 3 : 0.66)
    )
      return;
    // Reserve the crown for the contiguous bed. Fans, sponges and urchins
    // favour the ledges and vertical walls below it.
    if (
      !bed &&
      !hardCoralPatch &&
      carpet &&
      (!carpet.zone || carpet.zone(x, z, depth)) &&
      site.index !== 28 &&
      (site.index !== 32 || (x > 4 && depth < 7)) &&
      floor(x, z) > 3 - carpet.depth &&
      speciesIndex !== 6 &&
      random() > (site.index === 22 ? 0.19 : 0.056)
    )
      return;
    const [, palette, size] = species[speciesIndex];
    let paletteForSite = localPalettes[site.index]?.[speciesIndex] ?? palette;
    if (speciesIndex === 0) paletteForSite = softColors[site.index] ?? palette;
    if (speciesIndex === 5 && carpet) paletteForSite = carpet.colors;
    if (speciesIndex === 1 && [24, 27].includes(site.index))
      paletteForSite = [0xf2a537, 0xe58a31, 0xeeb552];
    if (speciesIndex === 2 && site.index === 29)
      paletteForSite = [0xe4b447, 0xe1aa58, 0xd28635];
    // Soft trees grade into violet on the deeper Shark Island boulders
    // and on the eastern side of Hin Wong, away from the summit whips.
    let localColors = pigments[speciesIndex] ?? paletteForSite;
    if (
      speciesIndex === 0 &&
      site.index === 16 &&
      depth > 12 + 2 * Math.sin(z * 0.27)
    )
      localColors = [0x85518d, 0xa46299, 0xc795c4];
    if (
      speciesIndex === 0 &&
      site.index === 18 &&
      x > 9 + 3 * Math.sin(z * 0.21)
    )
      localColors = [0x896299, 0xa57bbf, 0xbb90b5];
    const color = choose(localColors);
    const whipStand = site.index === 18 && speciesIndex === 7;
    const count = whipStand
      ? 4
      : bed || [1, 3, 7, 8].includes(speciesIndex)
        ? 1
        : 2 + Math.floor(random() * 4);
    const angle = random() * TAU;
    const patchSize = largeFan
      ? 1.64
      : bed
        ? 0.79 + 0.45 * random()
        : typicalSize * size * (0.65 + random() * 0.72);
    for (let i = 0; i < count; i++) {
      const scale = patchSize * (i === 0 ? 1 : 0.36 + random() * 0.56);
      const a = i * 2.4 + angle,
        r = 0.59 * patchSize * Math.sqrt(i);
      const px = x + r * Math.cos(a),
        pz = z + r * Math.sin(a);
      const y = floor(px, pz);
      if (
        (wreck &&
          site.index !== 40 &&
          Math.abs(px) < [16, 9, 5][site.index - 9] &&
          Math.abs(pz) < [45, 52, 26][site.index - 9]) ||
        y > -1.35 * scale ||
        y < -site.maxDepth - 1 ||
        (floor.rock && !floor.rock(px, pz))
      )
        continue;
      if (
        site.hookPoints?.some(([x, , z]) => Math.hypot(px - x, pz - z) < 1.55)
      )
        continue;
      const p = point(px, y, pz);
      if (p.distanceToSquared(entry) < Math.max(3.24, scale * scale * 1.92))
        continue;
      // Tilt out of the cliff, retaining some upward growth.
      const normal = point(
        y - floor(px + 0.14, pz),
        0.14,
        y - floor(px, pz + 0.14),
      ).normalize();
      const rotation = new THREE.Quaternion().setFromUnitVectors(
        up,
        normal.lerp(up, whipStand ? 0.87 : largeFan ? 0.45 : 0.26).normalize(),
      );
      rotation.multiply(
        new THREE.Quaternion().setFromAxisAngle(
          up,
          largeFan ? -heading - 0.16 : random() * TAU,
        ),
      );
      const dimensions = point(
        scale * (0.8 + random() * 0.45),
        scale * ((speciesIndex === 5 ? 0.94 : 0.74) + random() * 0.55),
        scale,
      );
      if (largeFan) dimensions.set(1.96, 1.92, 1.43);
      if (whipStand) dimensions.multiply(point(0.61, 1.39, 0.61));
      const transform = new THREE.Matrix4().compose(p, rotation, dimensions);
      const tint = new THREE.Color(color)
        .offsetHSL((random() - 0.5) * 0.033, 0, 0)
        .multiplyScalar(0.71 + random() * 0.54);
      if (bed) {
        const current =
          Math.sin(0.87 * x + 0.44 * z) + Math.sin(0.31 * x - 0.7 * z);
        tint.lerp(new THREE.Color(carpet.colors[current < 0 ? 0 : 1]), 0.39);
      }
      colonies.push({ p, transform, tint, scale, speciesIndex, distance: 0 });
    }
  }

  const heading = THREE.MathUtils.degToRad(site.heading);
  if (fanRoot) patch(...fanRoot, false, true);
  // Dense, continuous bands near the entry and down the first reef edge.
  for (let i = 0; i < (wreck ? 10 : 81); i++) {
    const side = (random() - 0.5) * 13,
      ahead = random() * 19;
    patch(
      sx + side * Math.cos(heading) + ahead * Math.sin(heading),
      sz + side * Math.sin(heading) - ahead * Math.cos(heading),
    );
  }
  for (const [x, z, rx, rz] of site.reefs) {
    const area = Math.PI * rx * rz;
    const patches = Math.min(600, Math.ceil(area * density));
    for (let i = 0; i < patches; i++) {
      const a = random() * TAU,
        r = Math.sqrt(random()) * 1.07;
      patch(x + Math.cos(a) * r * rx, z + Math.sin(a) * r * rz);
    }
  }
  if (carpet) {
    // One jittered sample per square of reef surface avoids rows and stops
    // overlapping summit contours from producing identical stacked patches.
    for (let z = -site.radius; z < site.radius; z += carpet.spacing)
      for (let x = -site.radius; x < site.radius; x += carpet.spacing) {
        const px = x + random() * 0.47,
          pz = z + random() * 0.47;
        const y = floor(px, pz);
        // Keep avenues of whip coral and fans between the red hosts.
        if (
          site.index === 32 &&
          (px < 2 ||
            Math.cos(px * 0.52 + pz * 0.29) + 0.7 * Math.sin(pz * 0.86) < -0.43)
        )
          continue;
        if (carpet.zone && !carpet.zone(px, pz, -y)) continue;
        if (y < -carpet.depth || y > -0.6 || !floor.rock(px, pz)) continue;
        if (site.index === 28 && Math.sin(px * 0.39) + Math.cos(pz * 0.32) < 1)
          continue;
        if (
          site.index === 6 &&
          Math.sin(px * 0.49) +
            Math.cos(pz * 0.77) +
            0.5 * Math.cos(px * 1.36 + pz * 0.54) <
            -1.08
        )
          continue;
        const wet = THREE.MathUtils.smoothstep(
          y,
          -carpet.depth,
          3.4 - carpet.depth,
        );
        const gap =
          Math.sin(px * 1.44 + pz * 0.31) +
          Math.sin(pz * 1.48) +
          Math.cos(px * 1.76 - pz * 1.23);
        if (random() < wet * (gap > 2.17 ? 0.29 : 0.975)) patch(px, pz, true);
      }
  }
  return colonies;
}

// Relief, pigment and normal perturbation use the same filtered signal.
// Tangents come from the camera-space surface, so the relief follows the
// individual colony's rotation on sloping rock as well as both sides of a fold.
function tissue(shader, kind) {
  // Spacing is illustrative. Each repeat contains twelve cups. Small
  // Porites pores resolve much later than the flared tubes on a branch.
  const skeleton = {
    massive: 8.2,
    porites: 39.4,
    lobes: 18.8,
    sheet: 22.1,
    acropora: 18.4,
  }[kind];
  const surface =
    {
      massive: ".72*cups.g+.46*(cups.r-.5)+.18*fine.a+.09",
      porites: ".52+.48*(cups.r-.5)+.63*(cups.g-.5)+.23*(fine.a-.5)",
      pavona: ".49*cups.r+.31*fine.r+.20*cups.g",
      platygyra: ".18+.64*smoothstep(.21,.73,cups.b)+.24*(fine.g-.45)",
      lobes: ".54+.65*(cups.r-.5)+.49*(cups.g-.5)+.16*(fine.a-.5)",
      sheet: ".69*cups.r+.13*cups.g+.18*fine.r",
      sponge: ".58*cups.a+.26*fine.a+.16*clouds.g",
      soft: "mix(cups.r,cups.a,.22)",
      acropora: "mix(cups.r,fine.r,.18)",
      whip: "mix(cups.r,cups.a,.5)",
    }[kind] ?? "cups.r";
  const frequency =
    {
      dome: 5.23,
      cup: 3.6,
      pavona: 12.7,
      platygyra: 4.14,
      sponge: 1.97,
      soft: 2.13,
      stone: 5.14,
      whip: 2.71,
    }[kind] ?? 1.95;
  const reliefPattern =
    kind === "mushroom" ? radialSepta : kind === "dome" ? domeCups : "";
  // On vertical faces a single flat projection turns tiny polyps into
  // streaks. Reuse the fine detail lookup on a second axis for upright forms.
  const upright = ["sponge", "soft", "cup"].includes(kind);
  const features =
    {
      massive: `
      float pits=smoothstep(.32,.67,cups.g);
      diffuseColor.rgb*=vec3(.74,.71,.67)+pits*vec3(.38,.42,.45);
      tissueHeight+=.19*(pits-.5);
      `,
      porites: `
      float spots=smoothstep(.49,.79,clouds.a);
      tissueHeight+=.19*(cups.g-.5)+.11*(spots-.6);
      diffuseColor.rgb*=vec3(.78,.83,.87)+spots*vec3(.41,.34,.27);
      `,
      sheet: `
      float raised=smoothstep(.57,.90,cups.r);
      float hollow=1.-smoothstep(.12,.37,cups.r);
      tissueHeight+=.22*raised-.16*hollow+.12*(fine.g-.5);
      // Broken mineral bands follow the plate instead of a world axis.
      float bandPhase=length(restPoint.xz)*163.+restPoint.y*49.+1.67*clouds.r+1.36*speck.g;
      float rings=(1.-smoothstep(.48,2.7,fwidth(bandPhase)))*sin(bandPhase);
      diffuseColor.rgb*=1.+rings*.107;
      tissueHeight+=.083*rings;
      diffuseColor.rgb*=vec3(1.)+vec3(.18,.23,.21)*raised-.32*hollow;
      `,
      acropora: `
      // Each branch has a second, coarser scale of flared cups among the
      // fine skeletal ridges. Their sloping lips, stained grooves and
      // small recessed centres all follow the same filtered height tile.
      float lip=smoothstep(.55,.86,cups.r);
      float socket=1.-smoothstep(.12,.42,grit.r);
      float flare=smoothstep(.51,.81,grit.r+.095*(grit.b-.5));
      float wash=smoothstep(.17,.85,.5+.23*wave.x+.14*wave.y+.17*twistPhase.x+.37*(grit.b-.5));
      tissueHeight+=.14*lip+.31*flare-.23*socket+.14*(grit.b-.5);
      diffuseColor.rgb*=mix(vec3(.75,.79,.88),vec3(1.16,1.10,.97),wash);
      diffuseColor.rgb*=1.+.28*lip+.33*flare-.49*socket;
      `,
      sponge: `
      float pit=1.-smoothstep(.17,.43,cups.a);
      float rimEdge=smoothstep(.61,.85,cups.a);
      tissueHeight+=.14*rimEdge-pit*.25+.15*(cups.g-.5);
      diffuseColor.rgb*=vec3(1.)-vec3(.39,.49,.51)*pit+vec3(.12,.08,.04)*rimEdge;
      `,
      soft: `
      // Fine calyces on the terminal sprays, with paler radiating edges.
      float openBud=smoothstep(.65,1.68,polypLight);
      float flower=smoothstep(.54,.89,cups.r)*openBud;
      // Patchy groups of smaller flowers and shadowed gaps in a spray
      // stay legible once individual tentacles shrink below a pixel.
      float fringe=smoothstep(.33,.76,speck.r+.31*(clouds.g-.5))*openBud;
      diffuseColor.rgb*=vec3(.73,.69,.72)+.49*flower+.45*(cups.a-.45)+fringe*.29;
      tissueHeight+=.32*flower+.22*(cups.a-.42)+.28*fringe;
      // Mottled stalks with pale, translucent tips. Keep the colour
      // variation attached to each moving branch rather than the camera.
      float blush=smoothstep(.28,.75,.52*clouds.r+.48*speck.b+.23*(colonySeed-.5));
      diffuseColor.rgb*=mix(vec3(.82,.76,1.09),vec3(1.13,.91,.89),blush);
      diffuseColor.rgb+=vec3(.081,.063,.051)*(.3+blush)*(1.-openBud);
      float floret=smoothstep(.25,.73,.62*fine.r+.38*speck.g);
      tissueHeight+=openBud*(floret-.5)*.19;
      diffuseColor.rgb*=1.+openBud*(floret-.41)*.56;
      `,
      platygyra: `
      vec3 valley=vec3(.67,1.38,1.04), wall=vec3(1.26,.92,.71);
      diffuseColor.rgb*=mix(valley,wall,smoothstep(.24,.69,cups.b));
    `,
      pavona: `
      float bladePhase=phaseUv.y*139. + .12*(clouds.r-.5);
      float ridge=abs(fract(bladePhase)-.5)-.25;
      tissueHeight+=ridge*.42*(1.-smoothstep(.14,.67,fwidth(bladePhase)));
    `,
    }[kind] ?? "";
  const varyings =
    "varying float colonySeed; varying float colonyScale; varying float polypLight;\n" +
    (skeleton ? "varying vec3 restPoint; varying vec3 axisWeight;\n" : "") +
    (kind === "acropora" ? "varying float shelter;\n" : "") +
    (upright ? "varying vec3 sideProjection;\n" : "") +
    (reliefPattern ? "varying vec3 coralLocal;\n" : "");
  shader.vertexShader =
    (kind === "acropora" ? "attribute float branchShade;\n" : "") +
    varyings +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      `
      #include <begin_vertex>
      ${skeleton ? "restPoint=position; axisWeight=objectNormal*objectNormal;" : ""}
      ${kind === "acropora" ? "shelter=branchShade;" : ""}
      ${reliefPattern ? "coralLocal=position;" : ""}
      ${
        upright
          ? `
      sideProjection=vec3(dot(position,vec3(1.6,0.,-1.72)),
                          dot(position,vec3(-.80,2.07,-.75)),
                          abs(dot(objectNormal,vec3(-.33,-.56,.76))));
      `
          : ""
      }
      colonyScale=length(instanceMatrix[0].xyz);
      polypLight=color.g;
      colonySeed=fract(dot(instanceMatrix[3].xz,vec2(.781,.493)));
      float stretch=colonySeed-.5;
      transformed.x+=stretch*position.y*(.16+.095*sin(8.*position.z));
      transformed.z+=stretch*.12*position.x;
      // Colony-scale differences affect both sides of a fold equally.
      // Never jitter individual vertices or displace the buried foot.
      float crown=smoothstep(-.01,.29,position.y);
      float twist=sin(6.28*colonySeed+position.y*4.4+position.z*3.8);
      transformed.xz*=1.+crown*vec2(.19,-.13)*twist;
      transformed.y*=1.+crown*(.28*stretch+.062*sin(position.x*9.+colonySeed*12.));
      ${
        ["sheet", "pavona", "massive", "porites", "lobes"].includes(kind)
          ? `
      transformed.y+=crown*.023*sin(18.*position.x+twist)*sin(19.*position.z+6.28*colonySeed);
      `
          : ""
      }
      ${
        kind === "soft"
          ? `
      // Small, correlated differences in flowering and spread, fixed to
      // the branch through camera motion, current and changes of detail.
      float bud=smoothstep(.78,1.82,polypLight);
      float asymmetry=sin(dot(position,vec3(12.6,7.9,8.7))+colonySeed*6.28);
      transformed.y+=bud*.018*asymmetry;
      transformed.xz+=bud*position.xz*(.10*asymmetry+.16*stretch);
      `
          : ""
      }
    `,
    );
  shader.fragmentShader =
    varyings +
    shader.fragmentShader
      .replace(
        "#include <map_fragment>",
        `
      ${
        skeleton
          ? `
      // Three projections in undeformed space avoid streaking down the
      // side of a finger or across a folded lip. Both scales share the
      // same blend. All six reads use the existing mipmapped relief tile.
      vec3 axis=axisWeight*axisWeight*axisWeight;
      axis/=max(.00001,axis.x+axis.y+axis.z);
      vec3 tissuePoint=restPoint*clamp(colonyScale,.24,4.);
      vec3 twistPhase=sin(26.*tissuePoint.zxy+colonySeed*6.28);
      vec3 warped=tissuePoint+.007*twistPhase;
      vec3 pores=warped*(.94+.12*colonySeed)*${skeleton.toFixed(2)}+vec3(.7,1.41,2.1)*colonySeed;
      vec4 cups=axis.x*texture2D(map,pores.zy)+axis.y*texture2D(map,pores.xz)+axis.z*texture2D(map,pores.xy);
      // Stains diffuse across groups of neighbouring corallites. The
      // offsets are independent between colonies and stable across LODs.
      vec3 wave=sin(tissuePoint*vec3(27.,38.,56.)+1.7*twistPhase+colonySeed*9.);
      vec3 patchUV=(warped+.008*wave.yzx)*${(2.42 + skeleton * 0.26).toFixed(2)}+vec3(.51,1.41,.91)*colonySeed;
      vec4 grit=axis.x*texture2D(map,patchUV.zy)+axis.y*texture2D(map,patchUV.xz)+axis.z*texture2D(map,patchUV.xy);
      // Irregular bands spanning several cups. Cancel the repeated dark
      // centres in the coarser sample so only the fine pores read as holes.
      float stain=.064*wave.x*wave.y*wave.z+.10*(grit.b-.5);
      float ridges=.73*grit.g+.17*grit.b+.10*(.93-grit.r);
      vec4 clouds=vec4(grit.r, ridges+stain, grit.b, .51+stain+.61*(grit.a-grit.r));
      vec4 fine=vec4(clouds.grb,cups.a);
      vec4 speck=vec4(clouds.bag,cups.g);
      `
          : `
      ${
        kind === "dome"
          ? `// Equal-area cap projection keeps the stippling continuous at
          // the pole. A sphere UV has a separate longitude at every tip.
          vec2 capPoint=coralLocal.xz*inversesqrt(max(.31,.5+coralLocal.y));
          vec2 capMetres=capPoint*clamp(colonyScale,.24,4.);
          vec2 warp=sin(capMetres.yx*vec2(17.,22.)+colonySeed*6.28);
          vec2 phaseUv=(capMetres+.009*warp
            +.0024*sin(capMetres*vec2(47.,73.)+warp.yx))*1.53+colonySeed;`
          : `vec2 phaseUv=vMapUv*(.94+colonySeed*.23)+vec2(.2,.73)*colonySeed;`
      }
      vec4 cups=texture2D(map,phaseUv*${frequency.toFixed(2)});
      ${
        upright
          ? `
      vec4 fine=texture2D(map,sideProjection.xy*3.15+colonySeed);
      cups=mix(fine,cups,smoothstep(.09,.48,sideProjection.z));
      `
          : `vec4 fine=texture2D(map,mat2(3.11,5.13,-5.13,3.11)*phaseUv);`
      }
      vec4 clouds=texture2D(map,phaseUv*.407);
      // Overlapping growth patches and small scars on living tissue. UVs
      // stay local through current deformation and change of viewing angle.
      vec4 speck=texture2D(map,phaseUv*.831+vec2(.1,.4)*colonySeed);
      `
      }
      float fleck=(speck.g-.47)*.31+(speck.a-.46)*.57;
      float tissueHeight=${surface};
      ${reliefPattern}
      ${features}
      float mottled=(clouds.b-.5)*.14+(clouds.g-.5)*.48+fleck;
      tissueHeight+=.143*fleck;
      // Corallites resolve to pigment first, then to recesses surrounded
      // by a raised wall and radial septa. Filter each by pixel footprint.
      ${
        skeleton
          ? `
      // Mouths, calyx walls and the alternating septa are a single field.
      // Reuse it for pigment and slope so highlights move with the torch.
      float recess=1.-smoothstep(.13,.45,cups.r);
      float septum=smoothstep(.57,.98,cups.r);
      float pigment=smoothstep(.24,.71,clouds.g+.41*(clouds.a-.5));
      float raisedWall=smoothstep(.47,.83,cups.g);
      // A narrow collar of paler tissue around the mouth catches
      // grazing light. Filter the collar before it turns into speckle.
      vec3 cellSpace=pores*12.;
      float cellPixel=max(length(dFdx(cellSpace)),length(dFdy(cellSpace)));
      float resolved=1.-smoothstep(.105,.47,cellPixel);
      float collar=resolved*(1.-smoothstep(.022,.104,abs(cups.r-.372)))*smoothstep(.13,.40,cups.g);
      float seam=resolved*smoothstep(.66,.91,cups.g)*(1.-septum);
      float fleckHeight=.23*raisedWall+.16*septum-.23*recess+.156*collar-.092*seam;
      diffuseColor.rgb*=1.+.27*collar-.22*seam;
      tissueHeight+=fleckHeight+.37*(clouds.g-.47);
      diffuseColor.rgb*=mix(vec3(.69,.77,.78),vec3(1.23,1.12,1.01),pigment);
      diffuseColor.rgb*=1.+.31*raisedWall+.21*septum-.42*recess;
      diffuseColor.rgb+=vec3(.041,.048,.035)*septum;
      `
          : ["soft", "pavona", "sponge"].includes(kind)
            ? `
      // Scale the cell field along with the actual colony in metres. The
      // smallest cups should only resolve through the macro lens.
      vec2 growUV=phaseUv*clamp(colonyScale,.4,3.3);
      vec2 polyPos=growUV*${{ soft: "51.", sponge: "48.", pavona: "105." }[kind]};
      vec4 weather=texture2D(map,mat2(.469,-.863,.863,.469)*growUV*1.41+.076*speck.rb);
      float wear=weather.g+.19*weather.r+.23*clouds.b;
      float edgeStain=smoothstep(.49,.73,wear);
      float age=1.-smoothstep(.007,.042,abs(wear-.565));
      float reliefFade=1.-smoothstep(.012,.048,max(length(dFdx(growUV)),length(dFdy(growUV))));
      diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.691,.762,.79),vec3(1.23,1.11,1.07),edgeStain)+age*.076,reliefFade);
      tissueHeight+=reliefFade*(.35*(weather.g-.45)+.173*(edgeStain-.5)+.065*age);
      float footprint=max(length(dFdx(polyPos)),length(dFdy(polyPos)));
      float resolve=1.-smoothstep(.23,.59,footprint);
      if(resolve>0.){
        polyPos+=.31*sin(polyPos.yx*.58+colonySeed*6.28)+.29*sin(polyPos*.27);
        polyPos.x+=.5*mod(floor(polyPos.y),2.);
        float variance=fract(52.982*fract(dot(floor(polyPos),vec2(.06711056,.00583715))))-.5;
        vec2 unit=fract(polyPos)-.5+vec2(variance,.49*sin(46.*variance))*.137;
        float dist=length(unit);
        float rad=.26+.088*fleck+.122*variance;
        float edge=.051+.42*footprint;
        float rim=1.-smoothstep(.019,edge+.058,abs(dist-rad));
        float pupil=1.-smoothstep(.044,.166+edge,dist);
        float septa=cos(atan(unit.y,unit.x+.00001)*${kind === "soft" ? "8." : "12."})*(1.-smoothstep(.021,.123,footprint));
        ${
          kind === "soft"
            ? `
        // Eight lobes extend out from each resolved cup. Broader bands
        // of pigment take over when individual pinnules become subpixel.
        float rays=.5+.5*septa;
        float petals=smoothstep(.07,.16,dist)*(1.-smoothstep(.24,.42,dist-.11*rays));
        float bloom=petals*rays*rays*resolve*openBud;
        tissueHeight+=bloom*.29;
        diffuseColor.rgb+=bloom*vec3(.35,.27,.205);
        `
            : ""
        }
        float cup=(rim*(.61+.38*septa)-pupil)*resolve*(.46+.49*edgeStain);
        tissueHeight+=.26*cup;
        diffuseColor.rgb*=1.+.48*cup;
        diffuseColor.rgb+=${kind === "soft" ? "vec3(.26,.12,.061)" : "vec3(.077,.085,.065)"}*resolve*rim;
      }
      `
            : ""
      }
      float marbling=smoothstep(.31,.66,clouds.g+.49*fleck+.16*(colonySeed-.5));
      diffuseColor.rgb*=mix(vec3(.79,.86,.91),vec3(1.31,1.08,.92),marbling);
      diffuseColor.rgb*=max(.19,.32+.82*tissueHeight+.23*(fine.a-.45)+mottled);
      diffuseColor.rgb*=vec3(1.+.45*mottled,1.,1.-.69*mottled);
    `,
      )
      .replace(
        "#include <color_fragment>",
        `
        #include <color_fragment>
        ${
          kind === "soft"
            ? `
          float tipWash=smoothstep(1.17,2.73,polypLight);
          diffuseColor.rgb+=vec3(1.,.86,.68)*(.18*tipWash+.33*flower+.24*fringe);
          diffuseColor.rgb*=1.+.21*tipWash;
        `
            : kind === "sheet" || kind === "pavona"
              ? `
          float thinLip=smoothstep(1.46,2.19,polypLight+fleck*.35);
          diffuseColor.rgb+=vec3(.46,.36,.22)*thinLip*(.75+.39*colonySeed);
        `
              : kind === "sponge"
                ? `
          float osculum=smoothstep(1.13,1.51,polypLight);
          diffuseColor.rgb+=vec3(.26,.17,.103)*osculum*(.77+.31*colonySeed);
        `
                : ""
        }
        `,
      )
      .replace(
        "#include <normal_fragment_maps>",
        `
      #include <normal_fragment_maps>
      vec3 tx=dFdx(-vViewPosition),ty=dFdy(-vViewPosition);
      vec3 by=cross(ty,normal),bx=cross(normal,tx);
      float detT=dot(tx,by);
      float relief=${kind === "acropora" || kind === "stone" ? ".0021" : ".0046"}*tissueHeight+.0004*fine.a;
      vec3 slope=dFdx(relief)*by+dFdy(relief)*bx;
      slope*=sign(detT)/max(1.e-8,abs(detT));
      normal=normalize(normal-slope*inversesqrt(1.+.64*dot(slope,slope)));
    `,
      );
}

// The roots stay anchored. The current moves the crown, then ripples
// travel through the tentacles with slight differences between neighbours.
function addCurrent(
  material,
  seconds,
  flow,
  kind,
  lavender = false,
  magnificent = false,
  night,
) {
  material.customProgramCacheKey = () =>
    "reef-" +
    kind +
    (lavender ? "-lilac" : "") +
    (magnificent ? "-magnifica" : "");
  material.onBeforeCompile = (shader) => {
    shader.uniforms.reefTime = seconds;
    shader.uniforms.reefFlow = flow;
    if (kind === "tree") plumeSkin(shader);
    else if (kind !== "fan" && kind !== "anemone") tissue(shader, kind);
    if (kind === "cup") feedCups(shader, night);
    // Rotate the world current into each colony's tangent space. Project
    // out the normal so that a strong downflow doesn't pull tips through rock.
    const drift = `
      mat3 axes = mat3(instanceMatrix);
      vec3 scale2 = vec3(dot(axes[0],axes[0]),dot(axes[1],axes[1]),dot(axes[2],axes[2]));
      vec3 flow = (reefFlow*axes)/max(vec3(.36),scale2);
      flow.y = 0.;
      flow*=.58/max(.58,length(flow));
      float force = clamp(length(reefFlow)*2.,0.,1.);
      float phase = reefTime - dot(instanceMatrix[3].xz,vec2(.83,.34));`;
    let bend = "";
    if (kind === "anemone") {
      shader.vertexShader =
        "attribute vec4 strand; varying float rim; varying float filament; varying float ripple; varying float pigment;\n" +
        shader.vertexShader.replace(
          "#include <beginnormal_vertex>",
          `
        #include <beginnormal_vertex>
        ${drift}
        rim=sign(strand.w);
        // Negative values fade the carpet into the smooth column.
        filament=rim==0. ? smoothstep(.04,.81,normal.y)-1. : 1.;
        ripple=phase;
        pigment=fract(dot(instanceMatrix[3].xyz,vec3(.717,.13,.427)));
        vec3 offset=vec3(0.);
        if (rim!=0.) {
          float s=.955*min(uv.x,1.);
          float dome=max(0.,uv.x-1.);
          float seed=uv.y;
          vec3 extension=strand.xyz*(dome*abs(strand.w));
          vec3 base=position-extension;
          // The whole disc rolls with the swell, but individual tips
          // respond at different delays and have a shorter secondary bend.
          float wave=phase+base.x*5.+base.z*6.-s*(1.65+.17*seed);
          vec3 sway=vec3(.048*sin(wave)+.027*cos(seed+wave*1.67),0.,
            .038*cos(wave*.86)+.024*sin(seed*2.-wave*1.42));
          // The base barely bends. Flow leads the distal tips with a small
          // delay and short tentacles bow instead of stretching downstream.
          vec3 disp=flow*(.21+.105*sin(wave))+sway*(.23+.89*sqrt(force));
          disp*=inversesqrt(1.+25.*dot(disp,disp));
          offset=disp*s*(.28+.72*s);
          offset.y-=dot(offset,offset)*2.85;
          vec3 eye=((cameraPosition-instanceMatrix[3].xyz)*axes)/scale2-base-offset;
          vec3 tangent=normalize(strand.xyz+offset*5.);
          vec3 across=cross(tangent,eye);
          across*=inversesqrt(max(1.e-10,dot(across,across)));
          // A semicircular fan in the view plane closes the rounded tip
          // even when the strand is pointing almost straight at the lens.
          vec3 roundEnd=vec3(0.);
          if(dome>0.){
            roundEnd=cross(eye,across);
            roundEnd*=dome*inversesqrt(max(1.e-10,dot(roundEnd,roundEnd)));
            offset+=roundEnd*abs(strand.w)-extension;
            rim*=sqrt(max(0.,1.-dome*dome));
          }
          offset+=across*rim*abs(strand.w);
          objectNormal=normalize(cross(across,tangent)+.85*(across*rim+roundEnd)+vec3(0.,.42,0.));
        }
      `,
        );
      bend = "transformed+=offset;";
      shader.fragmentShader =
        "varying float rim; varying float filament; varying float ripple; varying float pigment;\n" +
        shader.fragmentShader
          .replace(
            "#include <map_fragment>",
            `
          // Move the short hairs with the swell. On each long tentacle
          // the flecks stay attached to its skin, even as its tip flexes.
          float dome=max(0.,vMapUv.x-1.);
          vec2 st=filament>.5
            ? vec2(.24*min(vMapUv.x,1.)+.009*dome,vMapUv.y+.009*rim)
            : vMapUv+.014*vec2(sin(ripple+17.*vMapUv.y),cos(ripple-16.*vMapUv.x));
          vec4 fibers=texture2D(map,st);
          // A whole colony shares its pigment. Fine flecking, translucent
          // margins and the start of the pale terminal band vary per strand.
          float lilac=${magnificent ? "smoothstep(.46,.87,pigment)" : lavender ? ".95" : ".0"};
          float rose=${magnificent ? "1.-smoothstep(.06,.31,pigment)" : ".0"};
          if(filament<.5){
            vec3 column=vec3(.69,.46,.54)*(.94+.18*fibers.r);
            diffuseColor.rgb*=mix(column,vec3(.112+fibers.r*1.95),1.+filament);
          }
        `,
          )
          .replace(
            "#include <color_fragment>",
            `
        #include <color_fragment>
        if(filament>.5){
          vec3 tip=mix(vec3(1.36,1.19,.92),vec3(1.02,.72,1.54),lilac);
          tip=mix(tip,vec3(1.43,.68,.68),rose);
          float flush=fract(vMapUv.y*7.83);
          float band=vMapUv.x-(.77+.165*flush);
          float cap=smoothstep(-.03,.066,band);
          float glint=max(0.,1.-abs(rim+.34)*3.7);
          diffuseColor.rgb*=mix(vec3(1.),vec3(.84,.69,1.13),lilac*.76);
          diffuseColor.rgb*=1.-.16*(1.-smoothstep(.0,.064,abs(band+.026)));
          diffuseColor.rgb=mix(diffuseColor.rgb,tip,cap*(.085+.31*flush));
          diffuseColor.rgb*=1.05-.29*rim*rim+.29*(fibers.r-.38);
          diffuseColor.rgb+=tip*(.018+.048*cap)*(glint*glint+.77*fibers.g);
        } else {
          ${
            magnificent
              ? `
          vec3 skirt=mix(vec3(.26,.078,.041),vec3(.34,.03,.235),lilac);
          skirt=mix(skirt,vec3(.4,.044,.07),rose);
          diffuseColor.rgb=mix(diffuseColor.rgb,skirt*(.39+.39*fibers.r+.7*vColor.g),
            .86*smoothstep(.15,.8,-filament));
          `
              : ""
          }
          diffuseColor.rgb+=vec3(.5,.53,.42)*fibers.g*smoothstep(.21,1.,vColor.g*5.)*(1.+filament);
        }
      `,
          )
          .replace(
            "#include <normal_fragment_maps>",
            `
        #include <normal_fragment_maps>
        // Resolve the rounded cross-section between the two edges of
        // the ribbon, including the hemisphere at its end.
        vec2 stX=dFdx(st),stY=dFdy(st);
        vec3 dx=-dFdx(vViewPosition),dy=-dFdy(vViewPosition);
        vec2 seam=vec2(dFdx(rim),dFdy(rim));
        if(filament>.5){
          float edge=1.-sqrt(max(0.,1.-rim*rim-dome*dome));
          vec2 across=seam*inversesqrt(max(1.e-9,dot(seam,seam)));
          normal=normalize(normal+.31*rim*vec3(across,0.)-.46*edge*normalize(vViewPosition));
        } else {
          // Convert the disc's UV slopes to view space. Fade out at
          // the column where the short tentacles stop.
          vec2 slope=(fibers.ba-128./255.)*3.8*(1.+filament);
          vec3 tx=cross(dy,normal),ty=cross(normal,dx);
          float det=dot(dx,tx);
          vec3 gradient=(tx*dot(stX,slope)+ty*dot(stY,slope))*sign(det)/max(abs(det),1.e-10);
          normal=normalize(normal-gradient*inversesqrt(1.+dot(gradient,gradient)));
        }
      `,
          );
    } else if (kind === "acropora") {
      // The pale axial corallites and the darker tissue between them share
      // the same geometry. Mipmaps filter the relief at a distance.
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
        #include <color_fragment>
        float tip=smoothstep(1.52,2.92,polypLight+.23*(wash-.5));
        float shoulder=smoothstep(.89,1.87,polypLight)*(1.-tip);
        vec3 growingEdge=mix(vec3(1.26,1.27,1.37),vec3(1.81,1.54,1.13),colonySeed);
        diffuseColor.rgb*=mix(vec3(.87,1.05,1.13),vec3(1.24,1.14,.95),wash);
        // Keep the rims visible across the transition to pale tips.
        diffuseColor.rgb+=growingEdge*(.041*flare+.054*shoulder);
        diffuseColor.rgb=mix(diffuseColor.rgb,growingEdge*(.61+.63*tissueHeight),tip*.5);
        diffuseColor.rgb*=1.-shelter*vec3(.88,.80,.68);
        `,
      );
    } else if (
      kind === "whip" ||
      kind === "soft" ||
      kind === "fan" ||
      kind === "tree"
    ) {
      const flex = { whip: 1.19, soft: 0.35, fan: 0.3, tree: 0.48 }[kind];
      bend = `
        ${drift}
        float h=clamp(position.y,0.,1.45);
        float arc=phase*.86+h*2.36-position.z*3.;
        transformed+=${flex.toFixed(2)}*h*h*(
          flow*(.29+.11*sin(arc))+
          vec3(.068*sin(arc),-.012*force,.032*cos(arc*.8))*(.55+force));
        `;
      if (kind === "tree" || kind === "whip") {
        // Sweep the tops of small wall colonies with the current. Root
        // positions and the hard calcareous part stay fixed to the plate.
        bend += `
          float tuft=smoothstep(.11,.72,h);
          float roll=sin(phase*1.24-3.42*h+position.x*2.);
          transformed.xz+=tuft*force*(.12*flow.xz*roll+.028*vec2(cos(arc),roll));
        `;
      }
      if (kind === "tree") {
        // Sample the same travelling wave on both sides of each fork.
        // All levels share this displacement, including the narrow rim.
        bend += `
          float surge = sin(phase*1.38-4.6*h+dot(position.xz,vec2(5.4,-3.8)));
          float reach = smoothstep(.075,.65,h);
          float fold = reach*(.021+.026*force)*surge;
          transformed.xz += fold*(position.xz+.72*flow.xz);
          transformed.y += reach*(.011*surge-.033*(1.-force));
        `;
      }
      if (kind === "fan") {
        // Pressure across the sheet twists its free edges in opposite
        // directions. Use the existing twig texture to round the branches.
        bend += `
          float fanSeed=fract(dot(instanceMatrix[3].xz,vec2(.37,.917)))*6.283;
          float spread=sin(fanSeed)*.146;
          transformed.x+=spread*position.x*uv.y;
          transformed.y+=uv.y*(.078*cos(fanSeed+position.x*3.7)+.05*spread);
          transformed.z+=uv.y*uv.y*(.083*sin(fanSeed+uv.x*17.4)+.11*spread);
          transformed.z+=uv.y*position.x*(.044*flow.z+.023*force*sin(phase*1.31+position.x*4.));
        `;
        shader.fragmentShader = shader.fragmentShader
          .replace(
            "#include <map_fragment>",
            `
            #include <map_fragment>
            // Preserve the fine branch network as its alpha mipmaps blend.
            float clarity=1.-smoothstep(.0015,.008,max(length(dFdx(vMapUv)),length(dFdy(vMapUv))));
            float branch=sampledDiffuseColor.r;
            float twig=branch*sampledDiffuseColor.a;
            diffuseColor.rgb*=.62+.59*branch+.17*clarity;
            diffuseColor.rgb*=mix(vec3(.73,.61,.59),vec3(1.08,1.12,1.18),smoothstep(.03,.57,vMapUv.y));
            vec2 twigSlope=vec2(dFdx(twig),dFdy(twig));
          `,
          )
          .replace(
            "#include <normal_fragment_maps>",
            `
            #include <normal_fragment_maps>
            normal=normalize(normal-vec3(clamp(twigSlope,vec2(-.34),vec2(.34)),0.));
          `,
          );
      }
    }
    shader.vertexShader =
      "attribute float coverage; varying float reefCoverage; uniform float reefTime; uniform vec3 reefFlow;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
        #include <begin_vertex>
        reefCoverage=coverage;
        ${bend}
      `,
      );
    // Complementary screen-door masks crossfade two opaque meshes without
    // sorting transparent geometry or drawing the same pixel twice.
    shader.fragmentShader =
      "varying float reefCoverage;\n" +
      shader.fragmentShader.replace(
        "#include <clipping_planes_fragment>",
        `
      #include <clipping_planes_fragment>
      if(reefCoverage<.99999){
        float mask=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        if (reefCoverage>0. ? mask>=reefCoverage : mask< -reefCoverage) discard;
      }
    `,
      );
  };
}

// Render variants remain in the nine original ecological categories.
// A separate deterministic stream preserves all stone and colony locations.
function growthForms(site, colonies) {
  const variety = generator(7374 + site.index);
  const guilds = new Map(
    [2, 4, 8].map((kind) => [
      kind,
      coralSpecies.filter(
        (form) => form.category === kind && form.sites.includes(site.index),
      ),
    ]),
  );
  const types = species.map(([grow]) => grow);
  const forest = site.index === 38 || site.index === 39;
  const local = regionalForms(site);
  const select = generator(14331 + site.index);
  const tints = new Map([
    [montipora, new THREE.Color(0xc78147)],
    [galaxea, new THREE.Color(0x659c6e)],
    [mushroom, new THREE.Color(0xbd9169)],
    [cabbage, new THREE.Color(0x92a37c)],
    [honeycombDome, new THREE.Color(0xb5b593)],
    [cauliflower, new THREE.Color(0xc99c83)],
    [poritesHelmet, new THREE.Color(0xc9b06b)],
    [pavona, new THREE.Color(0xa49969)],
    [platygyra, new THREE.Color(0x9b9d72)],
  ]);
  const r = generator(10473 + site.index);
  const tables = generator(52711 + site.index);
  // The Pathew study records the dominant genera for both islands.
  // Keep some broad stretches of anemones between these stands.
  const ranIslands = site.index === 41 || site.index === 42;
  const folded = site.index === 35 || site.index === 34 || site.index === 15;
  const variants = new Map();
  const leatherTint = new THREE.Color(0xc4a574);
  const fingerTint = new THREE.Color(0x8d8b71);
  for (const colony of colonies) {
    const { speciesIndex: id, p } = colony;
    const patch =
      0.12 * Math.cos(p.x * 0.39 + p.z * 0.59) + 0.1 * Math.sin(0.71 * p.z);
    let variant;
    if (!forest && id === 4 && r() < (folded ? 0.69 : 0.24) + patch)
      variant = scrolls;
    if (
      id === 0 &&
      p.y > -21 &&
      ![0, 4, 5, 9, 40].includes(site.index) &&
      r() < 0.24 + patch
    )
      variant = leather;
    if (!forest && id === 8 && r() < 0.39 + patch) variant = lobes;
    if (!forest && id === 2 && r() < (p.y > -14 ? 0.41 : 0.21) + patch)
      variant = fingers;
    variant = local(colony, select(), patch) ?? variant;
    if (site.index === 1 && id === 4 && p.x > 6 && p.z > 20 && patch > -0.11)
      variant = cabbage;
    if (site.index === 6 && id === 8 && p.y > -24)
      variant =
        patch > 0.036 ? poritesHelmet : patch < -0.04 ? platygyra : variant;
    if (id === 4 && site.index === 15 && p.y > -12)
      variant = patch > 0.015 ? pavona : patch > -0.09 ? scrolls : undefined;
    // The Ko Tao survey supports these genera around the island. Small
    // patches share a form, without claiming exact colony positions.
    if (site.region === "Koh Tao" && p.y > -18) {
      const stand =
        Math.sin(0.74 * p.x + 0.251 * p.z) +
        0.52 * Math.sin(0.48 * p.z - 0.39 * p.x);
      if (id === 4 && stand > 0.47) variant = montipora;
      if (id === 8 && stand < -0.99) variant = galaxea;
    }
    const candidates = guilds
      .get(id)
      ?.filter(
        ({ depthRange }) =>
          !depthRange || (-p.y >= depthRange[0] && -p.y <= depthRange[1]),
      );
    // Lak Siam's shallow reef. Keep the branching inventory category,
    // but never attach a stony coral species name to this hydrozoan.
    if (
      site.index === 29 &&
      id === 2 &&
      p.y > -6.5 &&
      p.z < 58 &&
      patch > -0.13
    ) {
      variant = fireCoral;
    } else if (
      candidates?.length &&
      p.y > -24 &&
      variety() <
        (forest ? 0.19 : ranIslands && id !== 4 ? 0.74 : 0.35) + patch * 0.42
    ) {
      const mix =
        variety() * 0.72 +
        0.28 * (0.5 + 0.5 * Math.sin(0.39 * p.x + 0.27 * p.z));
      variant =
        candidates[
          Math.min(candidates.length - 1, Math.floor(mix * candidates.length))
        ];
      colony.tint.lerp(new THREE.Color(variant.tint), 0.47);
      colony.scientificName = variant.scientificName;
    }
    // Flat, lit shoulders on the Similan reef. Do not displace a
    // named record with a generic table, or put shelves on vertical walls.
    if (
      id === 4 &&
      (site.index === 25 || site.index === 24) &&
      !colony.scientificName &&
      p.y > -19
    ) {
      const m = colony.transform.elements;
      if (m[5] > 0.81 * Math.hypot(m[4], m[5], m[6]) && tables() < 0.61 + patch)
        variant = tableAcropora;
    }
    if (!variant) continue;
    if (tints.has(variant)) colony.tint.lerp(tints.get(variant), 0.22);

    if (!variants.has(variant)) variants.set(variant, types.push(variant) - 1);
    colony.renderIndex = variants.get(variant);
    if (variant === leather) colony.tint.lerp(leatherTint, 0.32);
    if (variant === fingers) colony.tint.lerp(fingerTint, 0.17);
  }
  return types;
}

// One contiguous upload per changed attribute. A second visibility pass can
// run before rendering, so extend any pending range until the GPU receives it.
function markSlot(attribute, index) {
  const size = attribute.itemSize;
  const start = index * size;
  const range = attribute.updateRanges[0];
  if (!range) {
    attribute.addUpdateRange(start, size);
    attribute.needsUpdate = true;
    return;
  }
  const end = Math.max(range.start + range.count, start + size);
  range.start = Math.min(range.start, start);
  range.count = end - range.start;
}

// Keep shared mesh types and three levels of detail. Refill instance
// buffers only after the diver has moved, turned or changed the lens.
export function createCoral(scene, site, floor, random) {
  const forest = site.index === 38 || site.index === 39;
  const local = localGrowth(site, floor);
  const generated = forest
    ? losinForest(scene, site, floor, random)
    : growPatches(site, floor, random, local);
  for (const colony of generated) local.finish(colony, false);
  let colonies = separateCrowns(generated, site.index);
  const freeCount = colonies.length;
  if (site.index === 40) hardeepBottom(scene, floor, colonies);
  if (scene.userData.rockColonies)
    colonies.push(...scene.userData.rockColonies);
  const crusts = [],
    cups = [];
  for (const colony of wallGrowth(scene, site.index)) {
    if (colony.speciesIndex === 10) cups.push(colony);
    else if (colony.crust) crusts.push(colony);
    else colonies.push(colony);
  }
  const labels = new Map([
    [softCoral, "Soft coral"],
    [blackCoral, "Black coral"],
    [cupGeometry, "Orange cup coral"],
    [tableAcropora, "Table coral"],
    [seaFan, "Sea fan"],
    [staghorn, "Staghorn coral"],
    [fireCoral, "Fire coral"],
    [tubeSponge, "Tube sponge"],
    [plateCoral, forest ? "Table coral" : "Plate coral"],
    [anemone, "Anemone"],
    [urchin, "Long-spined urchin"],
    [seaWhip, "Sea whip"],
    [boulderCoral, "Boulder coral"],
    [scrolls, "Scroll coral"],
    [fingers, "Finger coral"],
    [lobes, "Lobed coral"],
    [leather, "Leather coral"],
    [encrustingSponge, "Encrusting sponge"],
  ]);
  const types = growthForms(site, colonies);
  for (let i = freeCount; i < colonies.length; i++)
    local.finish(colonies[i], true);
  if (site.index === 41)
    southernThicket(floor, colonies, types.push(blackCoral) - 1);
  fillReef(site, floor, colonies, freeCount, types);
  for (const colony of scene.userData.hullColonies ?? []) colonies.push(colony);
  if (cups.length) {
    const renderIndex = types.push(cupGeometry) - 1;
    for (const cup of cups) {
      cup.renderIndex = renderIndex;
      colonies.push(cup);
    }
  }
  scene.userData.colonies = colonies;
  scene.userData.anemones = colonies
    .filter((c) => c.speciesIndex === 5 && c.scale > 0.8)
    .map((c) => point(0, 0.37, 0).applyMatrix4(c.transform));
  // Small encrusting patches share draw budgets, but do not count as
  // standalone barrels in the inventory or displace macro subjects.
  if (crusts.length) {
    const renderIndex = types.push(encrustingSponge) - 1;
    for (const cluster of crusts) cluster.renderIndex = renderIndex;
    colonies = colonies.concat(crusts);
  }
  const material = new THREE.MeshLambertMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    color: new THREE.Color(1.44, 1.34, 1.29),
    map: polypTexture(),
  });
  // Outcrop colonies use this same mip chain. The coral material owns
  // its lifetime and the scene releases it once on a site change.
  scene.userData.polypMap = material.map;
  const fan = material.clone();
  fan.map = fanTexture(site.index);
  fan.alphaTest = site.index === 0 ? 0.44 : 0.39;
  // Warm, pale tissue catches light even when seen from the shaded side.
  if (site.index === 0) fan.color.setRGB(3.1, 2.25, 1.98);
  if (site.index === 18) fan.color.setRGB(1.86, 1.88, 1.87);
  const seconds = { value: 0 },
    night = { value: 0 };
  const tentacles = material.clone();
  tentacles.map = carpetTexture();
  tentacles.color.setRGB(1.95, 1.57, 1.3);
  const flow = { value: point(0.13, 0, 0.045) };
  const materials = new Map([
    [seaFan, fan],
    [anemone, tentacles],
    [seaWhip, material.clone()],
    [softCoral, material.clone()],
    [boulderCoral, material.clone()],
    [tubeSponge, material.clone()],
    [plateCoral, material.clone()],
  ]);
  if (cups.length) {
    const cupsMaterial = material.clone();
    addCurrent(cupsMaterial, seconds, flow, "cup", false, false, night);
    materials.set(cupGeometry, cupsMaterial);
  }
  if (
    types.includes(lobes) ||
    types.includes(fingers) ||
    types.includes(cauliflower)
  ) {
    const nodules = material.clone();
    addCurrent(nodules, seconds, flow, "lobes");
    for (const form of [lobes, fingers, cauliflower])
      materials.set(form, nodules);
  }
  for (const [form, kind] of [
    [mushroom, "mushroom"],
    [honeycombDome, "dome"],
    [poritesHelmet, "porites"],
    [pavona, "pavona"],
    [platygyra, "platygyra"],
  ]) {
    if (!types.includes(form)) continue;
    const variant = material.clone();
    addCurrent(variant, seconds, flow, kind);
    materials.set(form, variant);
  }
  materials.set(encrustingSponge, materials.get(tubeSponge));
  materials.set(montipora, materials.get(plateCoral));
  materials.set(galaxea, materials.get(boulderCoral));
  materials.set(cabbage, materials.get(plateCoral));
  const flexible = material.clone();
  addCurrent(flexible, seconds, flow, "soft");
  materials.set(leather, flexible);
  materials.set(blackCoral, flexible);
  materials.set(scrolls, materials.get(plateCoral));
  const branches = material.clone();
  addCurrent(branches, seconds, flow, "acropora");
  materials.set(staghorn, branches);
  addCurrent(material, seconds, flow, "stone");
  addCurrent(materials.get(tubeSponge), seconds, flow, "sponge");
  addCurrent(materials.get(plateCoral), seconds, flow, "sheet");
  materials.set(tableAcropora, branches);
  addCurrent(fan, seconds, flow, "fan");
  addCurrent(
    tentacles,
    seconds,
    flow,
    "anemone",
    site.index === 12 || site.index === 18 || site.index === 24,
    magnificentBed(site.index),
  );
  addCurrent(materials.get(seaWhip), seconds, flow, "whip");
  materials.get(softCoral).map = plumeTexture();
  addCurrent(materials.get(softCoral), seconds, flow, "tree");
  addCurrent(materials.get(boulderCoral), seconds, flow, "massive");
  for (const form of coralSpecies) {
    if (!types.includes(form)) continue;
    // Share the existing maze, dome and fine-pore skins with their named
    // counterparts even where the generic growth form is absent.
    const genus = form.scientificName.split(" ")[0];
    if (form.category === 8) {
      const skin =
        genus === "Platygyra" || genus === "Leptoria"
          ? platygyra
          : genus === "Porites"
            ? poritesHelmet
            : genus === "Diploastrea"
              ? honeycombDome
              : undefined;
      if (skin) {
        if (!materials.has(skin)) {
          const variant = material.clone();
          addCurrent(
            variant,
            seconds,
            flow,
            skin === platygyra
              ? "platygyra"
              : skin === honeycombDome
                ? "dome"
                : "porites",
          );
          materials.set(skin, variant);
        }
        materials.set(form, materials.get(skin));
        continue;
      }
    }
    const base =
      form.category === 2
        ? staghorn
        : form.category === 4
          ? plateCoral
          : boulderCoral;
    materials.set(form, materials.get(base) ?? material);
  }
  // Only the generic Losin plate becomes an Acropora table. Named
  // foliose species and scrolls keep their own folded sheet material.
  if (forest) materials.set(plateCoral, branches);
  // A colony can enter a detail level only once, even during a
  // crossfade. Size the shared buffers to this reef's actual populations.
  const populations = new Uint32Array(types.length);
  for (const colony of colonies)
    populations[colony.renderIndex ?? colony.speciesIndex]++;
  const budgets = [1340, 240, 56];
  const batches = budgets.map((limit, detail) =>
    types.map((grow, index) => {
      const capacity = Math.min(limit, populations[index] || 1);
      const mesh = new THREE.InstancedMesh(
        grow === cupGeometry
          ? cupGeometry(detail)
          : grow === seaFan
            ? seaFan(detail, site.index)
            : forest && grow === staghorn
              ? colonyMesh(antlers, detail)
              : (forest && grow === plateCoral) ||
                  grow.scientificName === "Acropora hyacinthus"
                ? colonyMesh(tableAcropora, detail)
                : grow === softCoral || grow === anemone
                  ? colonyMesh(grow, detail, site.index)
                  : regionalMesh(grow, detail, site),
        materials.get(grow) ?? material,
        capacity,
      );
      if (grow === montipora) mesh.userData.growthForm = "Montipora shelves";
      if (grow === galaxea) mesh.userData.growthForm = "Galaxea cups";
      if (grow.scientificName) mesh.userData.growthForm = grow.scientificName;
      if (grow === mushroom) mesh.userData.growthForm = "Mushroom disk";
      if (grow === cabbage) mesh.userData.growthForm = "Cabbage coral";
      if (grow === cauliflower) mesh.userData.growthForm = "Cauliflower bush";
      if (grow === honeycombDome) mesh.userData.growthForm = "Diploastrea dome";
      if (grow === poritesHelmet) mesh.userData.growthForm = "Porites helmet";
      if (grow === pavona) mesh.userData.growthForm = "Pavona fronds";
      if (grow === platygyra) mesh.userData.growthForm = "Platygyra maze";
      mesh.userData.reefLabel =
        labels.get(grow) ??
        { 2: "Branching coral", 4: "Plate coral", 8: "Massive coral" }[
          grow.category
        ] ??
        mesh.userData.growthForm ??
        "Reef colony";
      mesh.frustumCulled = false;
      mesh.count = 0;
      mesh.setColorAt(0, new THREE.Color());
      mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.geometry.setAttribute(
        "coverage",
        new THREE.InstancedBufferAttribute(
          new Float32Array(capacity),
          1,
        ).setUsage(THREE.DynamicDrawUsage),
      );
      // The initial full WebGL upload can leave partial ranges queued.
      for (const attr of [
        mesh.instanceMatrix,
        mesh.instanceColor,
        mesh.geometry.attributes.coverage,
      ])
        attr.onUpload(attr.clearUpdateRanges);
      scene.add(mesh);
      return { mesh, slots: [] };
    }),
  );
  for (const [index, { mesh }] of batches[2].entries()) {
    if (mesh.material === branches)
      bakeBranchShade(batches.map((level) => level[index].mesh.geometry));
  }
  scene.userData.reefContact = reefContact(colonies, batches[2]);
  // Cull against the crown, not a large sphere around the root. This lets
  // nearby visible polyps keep detail even when swimming low over dense beds.
  const crowns = batches[2].map(({ mesh: { geometry, material } }) => {
    geometry.computeBoundingSphere();
    const sphere = geometry.boundingSphere.clone();
    sphere.radius += material === tentacles ? 0.27 : 0.18;
    return sphere;
  });
  const origin = point(Infinity, Infinity, Infinity),
    orientation = new THREE.Quaternion();
  const frustum = new THREE.Frustum(),
    projection = new THREE.Matrix4(),
    world = new THREE.Matrix4(),
    bounds = new THREE.Sphere();
  // Static colonies keep their full non-uniform transforms. Scan only
  // packed root coordinates for the distance cutoff on extensive reefs.
  const roots = new Float64Array(3 * colonies.length);
  const spheres = new Float64Array(5 * colonies.length);
  for (let i = 0; i < colonies.length; i++) {
    const c = colonies[i];
    c.p.toArray(roots, i * 3);
    bounds
      .copy(crowns[c.renderIndex ?? c.speciesIndex])
      .applyMatrix4(c.transform);
    bounds.center.toArray(spheres, i * 5);
    spheres[i * 5 + 3] = bounds.radius;
    spheres[i * 5 + 4] =
      1 / Math.max(c.crust || c.juvenile ? 0.09 : 0.48, c.scale * c.scale);
  }
  const visible = [];
  function draw(colony, level, coverage) {
    if (!coverage) return;
    const { mesh, slots } =
      batches[level][colony.renderIndex ?? colony.speciesIndex];
    const index = mesh.count++;
    if (slots[index] !== colony) {
      slots[index] = colony;
      mesh.setMatrixAt(index, colony.transform);
      mesh.setColorAt(index, colony.tint);
      markSlot(mesh.instanceMatrix, index);
      markSlot(mesh.instanceColor, index);
    }
    const mask = mesh.geometry.attributes.coverage;
    const value = Math.fround(coverage);
    if (mask.array[index] !== value) {
      mask.array[index] = value;
      markSlot(mask, index);
    }
  }
  let previousTime = 0;
  return function update(camera, time = 0, velocity, dark = false) {
    night.value = dark ? 1 : 0;
    if (velocity) flow.value.copy(velocity);
    // Integrate phase to avoid snapping when the current slider changes.
    seconds.value +=
      (time - previousTime) *
      (1.32 + 0.78 * Math.min(1, flow.value.length() * 2));
    previousTime = time;
    if (
      projection.equals(camera.projectionMatrix) &&
      origin.distanceToSquared(camera.position) < 0.004 &&
      orientation.angleTo(camera.quaternion) < 0.035
    )
      return;
    projection.copy(camera.projectionMatrix);
    origin.copy(camera.position);
    orientation.copy(camera.quaternion);
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(
      world.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      ),
    );
    scene.userData.outcrops?.draw(camera, frustum);
    visible.length = 0;
    for (let i = 0; i < colonies.length; i++) {
      const x = roots[3 * i] - origin.x;
      const y = roots[3 * i + 1] - origin.y;
      const z = roots[3 * i + 2] - origin.z;
      const distance = x * x + y * y + z * z;
      if (distance > 1600) continue;
      const offset = 5 * i;
      bounds.center.fromArray(spheres, offset);
      // Allow for camera motion between instance buffer updates.
      bounds.radius = spheres[offset + 3] + (0.1 + Math.sqrt(distance) * 0.036);
      if (!frustum.intersectsSphere(bounds)) continue;
      const colony = colonies[i];
      colony.distance =
        bounds.center.distanceToSquared(origin) * spheres[offset + 4];
      visible.push(colony);
    }
    visible.sort((a, b) => a.distance - b.distance);
    for (const tier of batches) for (const { mesh } of tier) mesh.count = 0;
    // Tighten transition distances in densely populated views. A shared
    // threshold keeps colonies of equal apparent size at equal detail.
    const near = Math.min(100, visible[forest ? 24 : 51]?.distance ?? 100);
    const mid = Math.min(324, visible[forest ? 135 : 230]?.distance ?? 324);
    const far = Math.min(1500, visible[1300]?.distance ?? 1500);
    for (let i = 0; i < visible.length && i < 1300; i++) {
      const c = visible[i],
        d = c.distance;
      if (d >= far) break;
      const level = d < near ? 2 : d < mid ? 1 : 0;
      const end = level === 2 ? near : level === 1 ? mid : far;
      const start = level > 0 ? 0.87 : 0.71;
      const opacity = 1 - THREE.MathUtils.smoothstep(d, start * end, end);
      draw(c, level, opacity);
      if (opacity < 1 && level > 0) draw(c, level - 1, -opacity);
    }
    for (const tier of batches)
      for (const { mesh } of tier) mesh.visible = mesh.count !== 0;
  };
}
