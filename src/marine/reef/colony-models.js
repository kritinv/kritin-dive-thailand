import * as THREE from "three";
import { generator } from "../../environment/terrain.js";
import { TAU, up, point } from "./colony-math.js";
import { acroporaBranch } from "./acropora-branch.js";
import { softCoral } from "./forms/soft-coral.js";
import { fanTexture, seaFan } from "./forms/sea-fan.js";
import { staghorn } from "./forms/staghorn-coral.js";
import { antlers } from "./forms/losin-antlers.js";
import { tableAcropora } from "./forms/table-acropora.js";
import { tubeSponge } from "./forms/tube-sponge.js";
import { plateCoral } from "./forms/plate-coral.js";
import { carpetTexture, anemone } from "./forms/carpet-anemone.js";
import { seaWhip } from "./forms/sea-whip.js";
import { boulderCoral } from "./forms/boulder-coral.js";
import { scrolls } from "./forms/scroll-coral.js";
import { fingers } from "./forms/finger-coral.js";
import { lobes } from "./forms/lobed-coral.js";
import { leather } from "./forms/leather-coral.js";
import { urchin } from "./forms/long-spined-urchin.js";

// Build one shared mesh per species and detail level. Rings may flare, fold
// back inwards (the inside of a sponge) or follow a branching skeleton.
function colonyMesh(grow, detail, siteIndex = -1) {
  const axial = grow === staghorn || grow === antlers || grow === tableAcropora;
  const branching = grow.category === 2;
  const acropora = branching && grow.scientificName.startsWith("Acropora ");
  const warted = branching && grow.scientificName === "Pocillopora verrucosa";
  const positions = [],
    colors = [],
    uv = [],
    indices = [];
  function ring(count, previous, vertex, cap = false) {
    const first = positions.length / 3;
    for (let i = 0; i < count; i++) {
      const j = (i + 1) % count;
      if (cap) {
        indices.push(previous + i, first, previous + j);
        if (i > 0) continue;
      }
      const [x, y, z, light, u, v] = vertex((TAU * i) / count);
      positions.push(x, y, z);
      // Only free-standing octocoral crowns sample the tentacle map.
      // Stalks use three local projections, so their UVs are free.
      if (grow === softCoral) uv.push(u ?? -1, v ?? -1);
      else if (grow === anemone) uv.push(x + 0.32 * y, z - 0.08 * y);
      else if (grow === plateCoral || grow.category === 4)
        uv.push(2.35 * x + 0.4 * y, 2.35 * z - 0.7 * y);
      else if (
        grow.category === 8 ||
        grow === boulderCoral ||
        grow === lobes ||
        grow === leather
      )
        uv.push(x + 0.26 * y, z - 0.35 * y);
      else uv.push(2.3 * x + z, 2.3 * y + 1.7 * z);
      // Pigment shifts from the dark, warm foot to cooler pale growing tips.
      const mottling =
        Math.sin(x * 34 + 17 * z + 10 * y) * Math.cos(z * 23 - 4 * y);
      const warm = Math.max(0, 1 - light);
      colors.push(
        light * (1 + warm * 0.7 + mottling * 0.2),
        light * (1 - warm * 0.32),
        light * (1 + mottling * 0.15 + Math.max(0, light - 1) * 0.21),
      );
      if (previous !== undefined && !cap) {
        indices.push(
          previous + i,
          first + i,
          first + j,
          previous + i,
          first + j,
          previous + j,
        );
      }
    }
    return first;
  }

  function branchFlanks(anchor, axis, right, front, phase, base, tip) {
    // Embedded flanks pick up grazing light. Keep the tips of the
    // verrucae solid, and hollow only the Acropora radial cups.
    const count = grow.arms * grow.forks > 100 ? 2 : base > 0.035 ? 7 : 4;
    const elongated = grow.scientificName === "Acropora grandis";
    for (let i = 0; i < count; i++) {
      const t =
        0.25 + 0.68 * ((i + 0.74 + 0.21 * Math.sin(phase + i * 7)) / count);
      const angle = phase + i * 2.39996;
      const radial = right
        .clone()
        .multiplyScalar(Math.cos(angle))
        .addScaledVector(front, Math.sin(angle));
      const width = base * (1 - t) + tip * t;
      const size =
        Math.min(width * 0.41, warted ? 0.013 : 0.007) *
        (1 + 0.21 * Math.cos(3 * phase + i));
      const foot = anchor(t).addScaledVector(radial, width * 0.61);
      const lip = anchor(t)
        .addScaledVector(radial, width * 1.24 + size)
        .addScaledVector(axis, size * (elongated && t > 0.68 ? 3.1 : 1.12));
      const tangent = radial.clone().cross(axis);
      const normal = lip.clone().sub(foot).normalize();
      const along = tangent.clone().cross(normal);
      const cup = (centre, r, light, previous) =>
        ring(
          4,
          previous,
          (a) => {
            const v = centre
              .clone()
              .addScaledVector(tangent, r * Math.cos(a))
              .addScaledVector(along, r * Math.sin(a));
            return [v.x, v.y, v.z, light];
          },
          !r,
        );
      const baseRing = cup(foot, size * 1.56, 0.52);
      const rim = cup(
        lip,
        size * (warted ? 0.85 : 0.7),
        1 + 1.18 * t,
        baseRing,
      );
      cup(
        lip.addScaledVector(normal, size * (warted ? 0.66 : -0.49)),
        0,
        warted ? 1.68 : 0.26,
        rim,
      );
    }
  }

  function branch(a, b, base, tip, shade, light, sides = 3, rounded = false) {
    if (detail && axial)
      return acroporaBranch(ring, a, b, base, tip, shade, light, detail);
    const axis = b.clone().sub(a).normalize();
    // Keep the slender axial tips hollow rather than reducing the last
    // few millimetres of a branch to a needle.
    const primary = branching && rounded === "axial";
    const crown = primary && acropora && detail === 2;
    if (acropora) tip = Math.max(tip, base * 0.28);
    const right = point(0, 0, 0)
      .crossVectors(axis, Math.abs(axis.z) < 0.9 ? point(0, 0, 1) : up)
      .normalize();
    const front = right.clone().cross(axis);
    let last;
    const phase = b.x * 31 + b.z * 53 + b.y * 19;
    function section(p, r, value, rim = false, twist = 0) {
      last = ring(
        sides,
        last,
        (angle) => {
          const flute =
            branching && detail === 2 && r
              ? Math.cos(angle * 3 + phase + twist) +
                0.42 * Math.sin(angle * 2 - phase)
              : 0;
          const radius = r * (1 + 0.105 * flute);
          const v = p
            .clone()
            .addScaledVector(right, Math.cos(angle) * radius)
            .addScaledVector(front, Math.sin(angle) * radius);
          if (rim) v.addScaledVector(axis, r * 0.27 * flute);
          return [v.x, v.y, v.z, value * (1 + 0.16 * flute)];
        },
        r === 0,
      );
    }
    section(a, base, shade);
    const length = a.distanceTo(b);
    let middle;
    // The same elbow is present on both swimming and macro meshes. The
    // finer rings change the girth but never move the daughter branches.
    if (
      primary
        ? detail > 0
        : detail === 2 &&
          length > 0.13 &&
          (!branching || grow.arms * grow.forks < 80)
    ) {
      middle = a
        .clone()
        .lerp(b, 0.49)
        .addScaledVector(
          right,
          Math.sin(b.x * 47 + b.y * 7) * length * (primary ? 0.088 : 0.128),
        )
        .addScaledVector(
          front,
          Math.cos(b.z * 33) * length * (primary ? 0.067 : 0.108),
        );
      const radius = (base + tip) * 0.59;
      if (primary && detail === 2)
        section(
          a.clone().lerp(middle, 0.5),
          (base + radius) * (0.48 + 0.05 * Math.cos(phase)),
          shade * 0.8 + light * 0.2,
          false,
          1.2,
        );
      section(middle, radius, shade * 0.58 + light * 0.42, false, 2.5);
      if (primary && detail === 2)
        section(
          middle.clone().lerp(b, 0.5),
          (radius + tip) * (0.54 + 0.044 * Math.sin(phase)),
          shade * 0.29 + light * 0.71,
          false,
          3.8,
        );
    }
    section(b, tip, light);
    if (crown) {
      section(
        b.clone().addScaledVector(axis, tip * 0.79),
        tip * 0.69,
        2.61,
        true,
      );
      section(b.clone().addScaledVector(axis, tip * 0.39), 0, 0.33);
    } else if (rounded) {
      if (primary && detail === 2 && tip > base * 0.5)
        section(
          b.clone().addScaledVector(axis, tip * 0.62),
          tip * 0.78,
          light * 1.19,
          false,
          0.83,
        );
      section(b.clone().addScaledVector(axis, tip * 0.96), 0, light * 1.37);
    }
    // Anchor the next generation on the surface mesh's actual axis.
    // A straight chord can leave forks hanging free on curved branches.
    if (branching && middle) {
      const anchor = (t) =>
        t <= 0.49
          ? a.clone().lerp(middle, t / 0.49)
          : middle.clone().lerp(b, (t - 0.49) / 0.51);
      if (crown || (warted && primary && detail === 2)) {
        branchFlanks(anchor, axis, right, front, phase, base, tip);
      }
      return anchor;
    }
  }

  // Two vertices per section let hundreds of fine tentacles react to the
  // current. Expand each section along its view-space width in the shader.
  const strands = [];
  function tentacle(path, phase) {
    if (!strands.length)
      for (let i = 0; i < positions.length / 3; i++) strands.push(0, 0, 0, 0);
    path.forEach(({ p, radius, light, t }, i) => {
      const previous = path[Math.max(0, i - 1)].p;
      const next = path[Math.min(path.length - 1, i + 1)].p;
      const tangent = next.clone().sub(previous).normalize();
      const k = positions.length / 3;
      for (const side of [-1, 1]) {
        positions.push(p.x, p.y, p.z);
        uv.push(t, phase);
        strands.push(tangent.x, tangent.y, tangent.z, side * radius);
        colors.push(light * 1.2, light, light * (0.71 + 0.24 * light));
      }
      if (i > 0) indices.push(k - 2, k - 1, k, k - 1, k + 1, k);
    });
  }
  if (grow === softCoral) grow(detail, ring, branch, siteIndex);
  else grow(detail, ring, branch, tentacle, siteIndex);
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  if (strands.length)
    geometry.setAttribute(
      "strand",
      new THREE.Float32BufferAttribute(strands, 4),
    );
  geometry.computeVertexNormals();
  return geometry;
}

// Four tileable, independently filtered channels in one linear texture.
// R: cupped corallites with radial septa. G: joined honeycomb walls.
// B: meandering folds. A: finely pitted tissue. Bake once per session.
let reliefPixels;
function bakeRelief(size) {
  const pixels = new Uint8Array(size * size * 4);
  const random = generator(75),
    cells = 12;
  const center = Array.from({ length: cells * cells }, () => [
    0.19 + 0.62 * random(),
    0.19 + 0.62 * random(),
    0.8 + 0.42 * random(),
  ]);
  const byte = (x) => Math.max(0, Math.min(255, Math.round(x * 255)));
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const u = (i * TAU) / size,
        v = (j * TAU) / size;
      const x = (i * cells) / size + 0.097 * Math.cos(5 * v),
        y = (j * cells) / size + 0.14 * Math.sin(4 * u);
      let nearest = 9,
        second = 9,
        theta = 0,
        scale = 1;
      for (let b = Math.floor(y) - 1; b <= Math.floor(y) + 1; b++)
        for (let a = Math.floor(x) - 1; a <= Math.floor(x) + 1; a++) {
          const c =
            center[((b + cells) % cells) * cells + ((a + cells) % cells)];
          const dx = x - a - c[0],
            dy = y - b - c[1],
            d = dx * dx + dy * dy;
          if (d < nearest) {
            second = nearest;
            nearest = d;
            theta = Math.atan2(dy, dx);
            scale = c[2];
          } else if (d < second) second = d;
        }
      const radius = Math.sqrt(nearest),
        t = radius / scale;
      // A shallow, fluted bowl inside each wall. Alternate long and
      // short septa and rotate them per cup, all in the existing tile.
      const spokePhase = 12 * theta + 37 * scale + 1.7 * t;
      const spokes = Math.cos(spokePhase);
      const septa = 0.69 * spokes + 0.31 * (2 * spokes * spokes - 1);
      const polyp = Math.exp(-((t - 0.26 - 0.027 * spokes) ** 2) * 85);
      const mouth = Math.exp(-83 * t * t);
      const ridge = Math.exp(-12 * (Math.sqrt(second) - radius));
      const grooves = Math.cos(
        9 * u +
          4 * v +
          3.7 * Math.cos(3 * v - 2 * u) +
          1.7 * Math.sin(4 * u + 3 * v) +
          0.7 * Math.cos(7 * v),
      );
      const p = (i + j * size) * 4;
      pixels[p] = byte(0.48 + polyp * (0.37 + 0.27 * septa) - 0.43 * mouth);
      pixels[p + 1] = byte(
        0.31 +
          0.35 * radius +
          0.46 * ridge -
          0.21 * mouth +
          0.22 * polyp * septa,
      );
      pixels[p + 2] = byte(
        0.48 + 0.35 * grooves + 0.048 * Math.sin(5 * grooves + 6 * u),
      );
      pixels[p + 3] = byte(
        0.5 +
          0.27 * (random() - 0.5) -
          0.46 * Math.exp(-58 * nearest) +
          0.21 * polyp,
      );
    }
  return pixels;
}

function polypTexture() {
  // Resolve both the crests and gaps of the fine radial septa before the
  // mip chain filters them. The RGBA tile is shared across all growth forms.
  const size = 1024;
  reliefPixels ??= bakeRelief(size);
  const texture = new THREE.DataTexture(reliefPixels, size, size);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

// A site's dominant colonies, their natural colour range and size in metres.
const species = [
  [softCoral, [0xbf6a77, 0xd08165, 0xcc946e, 0xc98298], 0.91],
  [seaFan, [0xcb9652, 0xbb6549, 0xd8ad68, 0xba5754], 1.12],
  [staghorn, [0xb79e79, 0x98a696, 0xc9ac83, 0xbb9f9c], 1.05],
  [tubeSponge, [0xac6d4f, 0x995145, 0xad824b, 0x964950], 0.75],
  [plateCoral, [0xac7853, 0x89a16c, 0xceb480, 0xb68462], 1.19],
  [
    anemone,
    [0x8b775d, 0x8f916d, 0xc3a16d, 0x9d926f, 0x7d7853, 0x998367, 0x887354],
    0.94,
  ],
  [urchin, [0x181223, 0x211932], 1],
  [seaWhip, [0xedaa45, 0xd88645, 0xd4be84, 0xf6cd76], 1.1],
  [boulderCoral, [0xcbaa66, 0xa0a864, 0xc2b995, 0x8ba66b], 1.23],
];

export {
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
  scrolls,
  leather,
  urchin,
  polypTexture,
  species,
};
