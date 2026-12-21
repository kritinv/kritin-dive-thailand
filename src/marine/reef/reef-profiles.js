import { Color, Vector3, MathUtils } from "three";

// A near-field material is separate from the water colour. The swatches
// represent exposed rock, encrusting growth and sediment under white light.
// The fourth value controls how much of a mottled face retains bare stone.
const grounds = {
  tuff: [0x917053, 0xc35828, 0xe0ca99, 0.52],
  seamount: [0x4f5353, 0x903d4e, 0x9a947e, 0.32],
  terrace: [0x826341, 0xa94e38, 0xe2cd9d, 0.59],
  granite: [0x908f88, 0x925862, 0xdbd3bb, 0.25],
  cleft: [0x64666c, 0xad616d, 0xd1c7aa, 0.36],
  rose: [0x70615f, 0xbe5468, 0xd5c3a6, 0.87],
  red: [0x6c5041, 0xc34e2c, 0xcfb797, 0.89],
  violet: [0x625458, 0xa45382, 0xd7cdbd, 0.81],
  limestone: [0x898475, 0xb96a49, 0xe8ddbe, 0.63],
  shaded: [0x514e46, 0xd47137, 0xc7bba1, 0.91],
  rubble: [0xa7987b, 0xa87559, 0xf0e2bf, 0.43],
  thicket: [0x827556, 0x9d7952, 0xded1a8, 0.56],
  garden: [0x837747, 0xac7a48, 0xe1d0a5, 0.5],
  pinnacle: [0x57554b, 0x8e5552, 0xc5b58f, 0.76],
  amber: [0x776445, 0xc17839, 0xd9c392, 0.7],
  silt: [0x625e49, 0x936041, 0xbcb393, 0.35],
  grit: [0x706454, 0xb46337, 0xd7c59f, 0.42],
};

// Each upper/lower pair biases groups on sunny crowns and steep or deep
// faces. Null forms preserve the existing wreck distribution.
// The name at each row also identifies that site's evidence in docs/sites.
const tree = 0,
  fan = 1,
  branch = 2,
  sponge = 3,
  plate = 4,
  whip = 7,
  head = 8;
const profiles = [
  // Ground, upper form, lower form, slope break depth, distinct swatches.
  [
    "rose",
    tree,
    fan,
    16,
    {
      0: [0xf7a58d, 0xdc526b, 0xffc4af, 0xeb7287, 0xb83d66],
      1: [0xf79957, 0xe87a52, 0xaf73a4, 0xffae6d],
    },
  ], // Richelieu
  [
    "limestone",
    plate,
    fan,
    15,
    { 4: [0x998452, 0x706f3c, 0xbfac79], 1: [0xda8330, 0xb96637] },
  ], // Bon
  [
    "rubble",
    branch,
    head,
    17,
    { 2: [0x97765a, 0x805f48, 0xb59a73], 8: [0x816044, 0x96764d] },
  ], // Tachai
  [
    "granite",
    plate,
    fan,
    19,
    { 1: [0x996a46, 0xd98949], 3: [0x854c39, 0x653f34] },
  ], // Elephant Head
  [
    "red",
    tree,
    tree,
    13,
    {
      0: [0xf34824, 0xce2832, 0xd65329, 0xb82e50, 0xec764d],
      1: [0xd74e25, 0xea8b51],
      3: [0x893730, 0xb64522],
    },
  ], // Daeng
  [
    "violet",
    tree,
    tree,
    14,
    {
      0: [0x85349e, 0xca7194, 0x61367c, 0xb674c3, 0xe4969b, 0x993481],
      1: [0xd9a697, 0xb56c75],
    },
  ], // Muang
  [
    "pinnacle",
    head,
    sponge,
    20,
    {
      8: [0x9e7737, 0xab8a42],
      3: [0x652e2a, 0x79392f, 0x59312d],
      4: [0x8f774f, 0x89723c],
      7: [0xe1bb80, 0xc8894b],
    },
  ], // Chumphon
  [
    "rose",
    head,
    fan,
    14,
    {
      1: [0xf3dcc5, 0xf1e0b7],
      3: [0x64362a, 0xa25236],
      4: [0xa56147, 0x884839],
    },
  ], // Sail Rock
  [
    "limestone",
    head,
    tree,
    14,
    { 0: [0xf3963c, 0xe77620, 0xef9165], 3: [0xd96d30, 0xa63921] },
  ], // Shark Point
  [
    "grit",
    null,
    null,
    17,
    { 0: [0xdbc8ec, 0xe484b4, 0xf0e6df], 3: [0xac5072, 0xb98167] },
  ], // King Cruiser
  [
    "silt",
    null,
    null,
    20,
    { 0: [0xdcc9a9, 0xcc8777], 3: [0x8d6757, 0x90684f] },
  ], // Chang
  [
    "grit",
    null,
    null,
    18,
    { 3: [0x9a5330, 0xaf4d37], 2: [0x967843, 0xac9862] },
  ], // Sattakut
  [
    "amber",
    plate,
    whip,
    15,
    { 4: [0xb58940, 0x886330, 0xba9149], 7: [0xf0c687, 0xd89f51] },
  ], // Southwest
  [
    "thicket",
    branch,
    head,
    14,
    { 2: [0x936445, 0x976f4e, 0xb4855b], 8: [0x8a964d, 0x83773f] },
  ], // White Rock
  [
    "cleft",
    head,
    sponge,
    13,
    { 8: [0x9d884c, 0x869356, 0xab864b], 3: [0x9e6c45, 0x7f4636] },
  ], // Green Rock
  [
    "garden",
    plate,
    plate,
    10,
    { 4: [0xd9b478, 0xb58b50, 0xc9985b, 0xac7845], 8: [0x9b8845, 0xb89757] },
  ], // Japanese Gardens
  [
    "rose",
    tree,
    sponge,
    13,
    { 0: [0xf58fa8, 0xe36386, 0xf9b39e], 3: [0x9c4b58, 0xa7653f] },
  ], // Shark Island
  [
    "rubble",
    branch,
    head,
    9,
    { 2: [0xb59d76, 0x9b845f, 0xc0ae8a], 8: [0xb1a475, 0x93895c] },
  ], // Aow Leuk
  [
    "cleft",
    whip,
    fan,
    13,
    { 1: [0xc2b3d5, 0xe8d1ce], 7: [0xf6d7b1, 0xe9ad78, 0xd6be94] },
  ], // Hin Wong
  [
    "granite",
    head,
    plate,
    12,
    { 4: [0xb1a277, 0x8c7859], 8: [0xc6b281, 0xa59468] },
  ], // Laem Thian
  [
    "limestone",
    head,
    fan,
    13,
    { 1: [0xbe6833, 0xd49c5a], 8: [0x867745, 0xb09467] },
  ], // Bida Nok
  [
    "shaded",
    plate,
    sponge,
    14,
    { 4: [0xc0945b, 0xae784e], 3: [0x88573b, 0xc58655] },
  ], // Bida Nai
  ["limestone", tree, sponge, 16, { 3: [0x815034, 0xa14d28, 0xad6b45] }], // Anemone Reef
  [
    "shaded",
    tree,
    whip,
    13,
    {
      0: [0xe97945, 0xe66f80, 0xf8b86e, 0xde413a],
      3: [0xe69c35, 0xb6541e],
      7: [0xf8b546, 0xd17124, 0xdda647],
    },
  ], // Dok Mai
  [
    "granite",
    plate,
    fan,
    14,
    { 1: [0xe7961f, 0xf3b04a], 4: [0x809c41, 0x709851, 0x99b566] },
  ], // Christmas Point
  [
    "rubble",
    branch,
    fan,
    14,
    { 2: [0xc7ad87, 0xb2936a], 1: [0xf58843, 0xf1ac6d] },
  ], // East of Eden
  [
    "cleft",
    head,
    whip,
    16,
    {
      1: [0xe59b32, 0xcb7532, 0xe7b75e],
      3: [0x777c43, 0x788849],
      8: [0x588344, 0x93a664],
      7: [0xd48b5b, 0xad6852],
    },
  ], // Boulder City
  [
    "granite",
    tree,
    fan,
    15,
    { 0: [0x9061ab, 0xb582cf], 1: [0xf5ae30, 0xe78824] },
  ], // Racha Noi
  [
    "rubble",
    branch,
    fan,
    11,
    { 2: [0x936947, 0xb58752], 1: [0xbe6938, 0xe59752] },
  ], // Koh Haa
  [
    "rubble",
    branch,
    plate,
    12,
    { 2: [0xe6b445, 0xd28c26, 0xc07524], 4: [0xc4883e, 0xb18d56] },
  ], // Lak Siam
  ["garden", plate, sponge, 11, { 4: [0x858b39, 0xa6a750, 0x888234] }], // Shark Fin
  [
    "silt",
    sponge,
    fan,
    10,
    {
      1: [0xb88445, 0xa7723e],
      3: [0x71402b, 0x884836],
      7: [0xc4915e, 0xddba7b],
    },
  ], // Koh Chan
  [
    "red",
    whip,
    fan,
    14,
    {
      1: [0xec746b, 0xc54756],
      3: [0xd55024, 0xeb8325],
      7: [0xe59436, 0xf6c562],
    },
  ], // Hin Phloeng
  [
    "rubble",
    branch,
    head,
    10,
    { 2: [0xbb9761, 0x9d7955], 8: [0x96864e, 0xb49965] },
  ], // Talu
  [
    "thicket",
    head,
    sponge,
    12,
    {
      8: [0x9c6b3d, 0xb58959],
      3: [0x823f26, 0xa05439],
      7: [0xe7d3b8, 0xcaab8a],
    },
  ], // Luk Bat
  [
    "amber",
    plate,
    tree,
    10,
    {
      0: [0xffc933, 0xf0b024, 0xf2dc51],
      2: [0xac7fa8, 0x9c80a4],
      4: [0xbf925d, 0xe0b874, 0xb78947],
    },
  ], // Raab South
  [
    "garden",
    head,
    plate,
    13,
    { 8: [0x779044, 0xb19e42, 0x788438], 4: [0x96a45c, 0x828c42] },
  ], // Ngam Yai
  [
    "pinnacle",
    fan,
    head,
    15,
    { 1: [0xd29762, 0xb6714f], 8: [0x736544, 0x886746] },
  ], // Hin Pae
  [
    "rubble",
    head,
    plate,
    20,
    {
      8: [0xb78638, 0xd4a64e, 0xb08e50],
      4: [0xc3a26a, 0xa68a55],
      2: [0x977345, 0xb69763, 0xb28b5b],
    },
  ], // Losin NW
  [
    "thicket",
    branch,
    plate,
    20,
    { 2: [0x705441, 0x93664f, 0x764d30, 0x936636], 4: [0x897142, 0xa0794a] },
  ], // Losin S
  [
    "grit",
    null,
    null,
    20,
    { 0: [0xf2d7b3, 0xf1b67c], 3: [0xd67131, 0xc64e1b, 0x9d4a22] },
  ], // Hardeep
  [
    "amber",
    plate,
    fan,
    13,
    { 1: [0xf3a141, 0xdf7026, 0xc67347], 4: [0xb38b46, 0xc89d6f] },
  ], // Ran Ped
  [
    "shaded",
    head,
    sponge,
    12,
    { 3: [0xdb7826, 0xf6bd4a, 0xb85425], 4: [0xaa7232, 0xb1844f] },
  ], // Ran Gai
  [
    "silt",
    sponge,
    sponge,
    10,
    {
      1: [0x9c623d, 0xad763a],
      3: [0x74412a, 0x9b613a, 0x945035],
      4: [0xa1895b, 0xb09b7c],
    },
  ], // Rong Nang
  ["silt", null, null, 15, { 3: [0x756046, 0x8b684e] }], // Twin Ships
  [
    "tuff",
    head,
    fan,
    10,
    {
      1: [0xbd5931, 0xdc8b51, 0xf1a241],
      3: [0xb04a26, 0xff901e],
      8: [0x8e814a, 0x977346],
    },
  ],
  [
    "seamount",
    whip,
    fan,
    21,
    {
      1: [0x9e3147, 0xc65655, 0xcd794a],
      7: [0x943636, 0xf1a566],
      8: [0x97855f, 0x957b54],
    },
  ],
  [
    "terrace",
    branch,
    head,
    12,
    {
      1: [0xcd6749, 0x982e42],
      2: [0xd7bb90, 0xba894e, 0x969146, 0x9f8150],
      4: [0xa39242, 0xc59154],
      8: [0xb18735, 0x8e7c39, 0x997555],
    },
  ],
  [
    "limestone",
    tree,
    fan,
    20,
    { 0: [0xda6959, 0xff9553, 0xfbc690], 1: [0xa65336, 0xb7705c] },
  ],
  [
    "thicket",
    plate,
    branch,
    17,
    { 2: [0xd4b59c, 0xc5adc1, 0x9d897f], 4: [0xf4d297, 0xb9935c, 0xb49278] },
  ],
  [
    "garden",
    branch,
    fan,
    10,
    { 1: [0xb34232, 0xf07f32, 0xd9743f], 2: [0xe7dca6, 0xa8a362, 0x87774b] },
  ],
  [
    "seamount",
    head,
    sponge,
    14,
    {
      1: [0xc44e26, 0xca6628],
      3: [0xce433b, 0xf48747],
      8: [0xbd995a, 0x958351],
    },
  ],
  [
    "limestone",
    head,
    plate,
    18,
    {
      2: [0xdfc68c, 0xb28d66, 0xd4b79b],
      4: [0xb99867, 0xe7c782, 0xb49989],
      8: [0x88814a, 0x9a834a, 0xa99373],
    },
  ],
];

export function reefProfile(index) {
  const [bed, crown, ledge, depth, pigments] = profiles[index];
  const [stone, crust, sand, cover] = grounds[bed];
  return { bed, crown, ledge, depth, pigments, stone, crust, sand, cover };
}

// Nearby colonies tend to belong to one stand. Broad tide-facing bands
// break up at a smaller scale. All coordinates are in local game metres.
function bank(x, z, seed) {
  const { sin, cos } = Math;
  const s = sin(x * 0.33 + z * 0.15 + seed + 0.73 * cos(z * 0.47));
  const t = cos(z * 0.53 - x * 0.18 - seed + 0.46 * sin(x * 0.61));
  return 0.5 + 0.22 * s + 0.18 * t + 0.09 * sin(x * 1.47 + z * 0.93 + s + t);
}

export function localGrowth(site, floor) {
  const id = site.index;
  const { bed, crown, ledge, depth, pigments, stone, crust } = reefProfile(id);
  const phase = id * 2.394;
  const paint = new Color(),
    shape = new Vector3();
  const forest = id === 38 || id === 39;
  const exposed = bed === "granite" || id === 26;
  return {
    zone(x, z, d, original, roll) {
      if (crown === null || original < 0 || original === 6) return original;
      if (id === 32 && x < 0 && d < 14)
        return roll < 0.64 ? plate : roll < 0.81 ? tree : head;
      if (id === 15 && d < 10 && roll < 0.64) return plate;
      if (id === 35 && d < 9 && roll < 0.51) return plate;
      if (original === 5) return original;
      const cover = bank(x, z, phase);
      if (id === 2 && z < -13 && d < 29 && roll < 0.5 + 0.3 * cover)
        return roll < 0.34 ? fan : tree;
      if (id === 1) {
        // Koh Bon. Use the bank mask to soften the boundaries between
        // the southern cove, cleaning ridge and northern hard-coral slope.
        if (x > 6 && z > 20 && d < 30 && roll < 0.53 + 0.28 * cover)
          return plate;
        if (
          x < -6 &&
          Math.abs(z - 0.15 * x - 3) < 9 + 4 * cover &&
          d < 39 &&
          roll < 0.72
        )
          return roll < 0.29 ? tree : roll < 0.6 ? sponge : fan;
        if (
          z < -16 &&
          x > -38 &&
          d >= 18 &&
          d < 28 &&
          roll < 0.4 + 0.24 * cover
        )
          return roll < 0.24 ? head : branch;
      }
      if (id === 30 && d < 11 && cover > 0.31 && roll < 0.61) return plate;
      if (id === 32 && cover > 0.39 && roll < 0.76)
        return roll < 0.51 ? whip : fan;
      if (id === 6 && d > 16 && d < 24 && cover > 0.47 && roll < 0.47)
        return head;
      if (exposed && cover < (id === 3 ? 0.52 : 0.38)) return -1;
      if ((id === 17 || id === 43) && cover < 0.32) return -1;
      if (cover < 0.39 || roll > 0.14 + 0.73 * (cover - 0.39)) return original;
      const slope =
        Math.abs(floor(x + 0.36, z) - floor(x - 0.36, z)) +
        Math.abs(floor(x, z + 0.36) - floor(x, z - 0.36));
      return d > depth || slope > 1.08 ? ledge : crown;
    },
    finish(colony, attached) {
      const { p, tint, speciesIndex: kind, transform } = colony;
      if (kind === 6) return;
      const row = bank(p.x, p.z, phase);
      const stripe = bank(p.z + p.y * 0.47, p.x, phase + kind * 0.75);
      const options = pigments[kind];
      if (options) {
        const n = Math.min(
          options.length - 1,
          Math.floor(stripe * options.length),
        );
        const brightness = MathUtils.clamp(
          (tint.r + tint.g + tint.b) * 0.54,
          0.68,
          1.19,
        );
        tint.lerp(
          paint.setHex(options[n]).multiplyScalar(brightness),
          attached ? 0.87 : 0.47,
        );
      } else if (attached && kind !== 5) {
        tint.lerp(paint.setHex(kind === 3 || kind === 1 ? crust : stone), 0.36);
      }
      // Keep mesh-anchored landmarks, wreck growth and animal hosts fixed.
      if (attached || crown === null || kind === 5) return;
      let width = 0.87 + 0.27 * row,
        height = 0.81 + 0.36 * stripe;
      if (kind === plate) {
        width *= id === 15 || id === 35 ? 1.21 : 1.07;
        height *= id === 35 ? 1.09 : 0.91;
      } else if (kind === branch) {
        height *= id === 39 ? 1.23 : id === 33 || id === 17 ? 0.72 : 0.97;
        width *= forest ? 1.04 : id === 17 ? 0.85 : 1;
      } else if (kind === head) {
        width *= id === 38 || id === 14 || id === 36 ? 1.27 : 1.03;
        height *= id === 38 ? 1.16 : 0.94;
      } else if (kind === sponge) {
        height *= id === 6 || id === 34 ? 1.38 : id === 43 ? 0.72 : 1;
        width *= id === 43 ? 1.12 : 0.93;
      } else if (kind === whip) {
        height *= id === 32 || id === 23 ? 1.32 : 1;
      } else if (kind === tree) {
        width *= id === 5 ? 1.16 : 0.98;
        height *= id === 4 ? 1.17 : id === 5 ? 0.86 : 0.96;
      }
      transform.scale(shape.set(width, height, width * (0.87 + 0.23 * stripe)));
      colony.scale *= Math.max(width, height);
    },
  };
}

// Neighbouring thickets can interlock, but a branch cannot grow out of
// the middle of a solid dome. Test crown centres in small local bins, in
// metres. A cliff can carry colonies directly above one another.
const footprints = [0.245, 0.1, 0.3, 0.29, 0.48, 0, 0, 0.055, 0.49];
export function separateCrowns(colonies, index) {
  const { crown } = reefProfile(index);
  if (crown === null) return colonies;
  const grid = new Map();
  const rejected = new Set();
  const candidates = [];
  for (const c of colonies) {
    const type = c.speciesIndex;
    if (!footprints[type]) continue;
    const centre = new Vector3(0, type === plate ? 0.18 : 0.24, 0).applyMatrix4(
      c.transform,
    );
    const radius = Math.min(1.96, footprints[type] * c.scale);
    const preferred =
      type !== crown ? 1 : type === tree ? 2.12 : index === 38 ? 1.08 : 1.48;
    candidates.push({ c, type, centre, radius, score: preferred * c.scale });
  }
  candidates.sort((a, b) => b.score - a.score);
  const solid = (t) => t === head || t === plate;
  const spreading = (t) => t === branch || t === tree;
  function blocked(cell, item) {
    if (!cell) return false;
    const { centre, radius, type } = item;
    for (const other of cell) {
      if (other.type === type && (type === branch || type === tree)) continue;
      // Leave room for branches to spread above the base. Adjacent
      // plates, by contrast, frequently overlap in horizontal tiers.
      const mixed =
        (solid(type) && spreading(other.type)) ||
        (solid(other.type) && spreading(type));
      const spacing = mixed
        ? 1.31
        : type === plate && other.type === plate
          ? 0.61
          : 0.94;
      const separation = (radius + other.radius) * spacing;
      if (centre.distanceToSquared(other.centre) < separation * separation)
        return true;
    }
    return false;
  }
  for (const item of candidates) {
    const key =
      Math.floor(item.centre.x / 6) * 1024 + Math.floor(item.centre.z / 6);
    let occupied = false;
    for (let i = -1; i <= 1 && !occupied; i++)
      for (let j = -1; j <= 1; j++) {
        if (!blocked(grid.get(key + 1024 * i + j), item)) continue;
        occupied = true;
        break;
      }
    if (occupied) rejected.add(item.c);
    else {
      if (!grid.has(key)) grid.set(key, []);
      grid.get(key).push(item);
    }
  }
  return colonies.filter((c) => !rejected.has(c));
}
