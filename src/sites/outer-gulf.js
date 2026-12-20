// Horizontal offsets and relief between reported depth bands are approximations.
// Coordinates are in metres relative to the centre of each playable area.
import { MathUtils } from "three";

const { smoothstep } = MathUtils;
const sea = "Gulf of Thailand";

// These are two windows onto the same reef. Local x increases eastward,
// z southward. All offsets below are relative to the islet. The DMCR
// survey describes broad, sheltered south and west aprons (~200 m) and
// steep north and east faces (~20–30 m). See docs/losin-review.md.
// https://anyflip.com/wrgwc/cfvs/basic
// https://projects.dmcr.go.th/miniprojects/173/description/48924
// https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2020.00130/full
// https://www.dmcr.go.th/detailAll/53574/nws/22
// https://www.dmcr.go.th/detailAll/77863/nws/
// https://www.dmcr.go.th/detailAll/83817/nws/
// https://www.thaiscience.info/Journals/Article/WJST/10996804.pdf#page=3
// https://www.freedomdive.com/en/dive_location/losin
function losin(cx, cz, radius) {
  const relief = [
    // Broad leeward apron and overlapping reef slopes on both sides.
    [-88, 89, 125, 124, 16.1, 5.2],
    [-92, 18, 123, 75, 16.2, 5.8],
    [-21, 92, 68, 124, 16.6, 5.5],
    [-41, 27, 69, 58, 11.4, 4.2],
    [-8, 7, 37, 37, 8.1, 4.2],
    [0, 0, 19, 20, 4.6, 4.4],
    // Dry rock and beacon. Its base stays visible from both approaches.
    [1, -1, 7.4, 8.5, -2.65, 8.7],
    [-6, -3, 9, 10, 2.8],
    [7, 9, 9, 11, 3.9],
    // The northern shoulder follows the crest into the steep water.
    [-9, -22, 13, 10, 14.2],
    [12, -14, 10, 12, 13.1],
    [21, 6, 11, 15, 15.6],
    [-29, -24, 20, 18, 12.8],
    [-47, -39, 19, 19, 9.3],
    [-39, -27, 24, 30, 8.7],
    [-66, -21, 15, 23, 11.8],
    [-80, -12, 21, 17, 14.4],
    // West-facing table shelf with a series of low outcrops.
    [-53, 3, 24, 17, 9.9],
    [-85, 13, 16, 21, 13.8],
    [-103, 31, 21, 17, 14.7],
    [-119, 9, 15, 20, 15.3],
    [-115, -16, 15, 17, 18.4],
    [-135, 44, 21, 19, 15.8],
    [-158, 22, 17, 21, 19.7],
    [-164, -3, 18, 14, 21.1],
    // The southern coral field steps down into branching stands. Broken
    // fingers beyond the field indicate the slope, not surveyed bearings.
    [-29, 35, 23, 23, 9.2],
    [12, 42, 19, 25, 9.5],
    [-11, 63, 19, 24, 10.2],
    [20, 65, 20, 21, 12.8],
    [-37, 73, 15, 21, 13.4],
    [-5, 92, 20, 23, 14.8],
    [26, 86, 16, 17, 15.4],
    [-36, 98, 18, 20, 15],
    [-62, 71, 19, 17, 15.3],
    [-74, 87, 15, 18, 14.8],
    [-82, 105, 14, 17, 15.1],
    [-116, 130, 16, 23, 17.4],
    [-100, 141, 12, 19, 15.5],
    [-45, 141, 19, 23, 16.1],
    [-25, 123, 16, 17, 15.8],
    [-16, 155, 12, 19, 18],
    [-4, 177, 15, 18, 23],
    [22, 133, 15, 18, 21],
  ];
  return relief
    .map(([x, z, ...shape]) => [cx + x, cz + z, ...shape])
    .filter(
      // Include shoulders centred outside the view that still cross a
      // corner of the square terrain grid (with the 25 m swim margin).
      ([x, z, rx, rz]) =>
        Math.abs(x) < radius + rx + 27 && Math.abs(z) < radius + rz + 27,
    );
}

export const outerSites = [
  // https://thai-scuba.com/wp/project/suddhadib-3d-gallery/
  // https://www.padi.com/dive-site/thailand/hardeep-suddhadip-wreck/
  {
    index: 40,
    name: "Hardeep · SS Suddhadib",
    region: "Samae San",
    sea,
    habitat: 9,
    description:
      "The steamer rests on its starboard side. Swim along the upper hull from the bow, then look through the portholes into the forward hold known as the Cathedral.",
    radius: 81,
    maxDepth: 27,
    spawn: [4.7, 14.8, -29.6],
    heading: 222,
    pitch: -0.46,
    fog: 0.069,
    reefs: [
      [26, -18, 6, 8, 25.8],
      [-25, -24, 6, 12, 26],
      [27, 14, 6, 8, 25],
      [-19, 48, 6, 6, 26],
      [4, -49, 7, 6, 26],
      [-27, 12, 7, 9, 25],
    ],
    points: [
      ["Bow chain", 6, 20, -29],
      ["Cathedral", 1, 21.5, -17],
      ["Engine room", 1.5, 20.5, 2],
      ["Shaft tunnel", 0, 21.5, 18],
      ["Aft cabin", 6, 21, 28],
    ],
  },
  // https://www.thaioceanacademy.com/samaesarndive
  // https://www.divecentrepattaya.com/go-diving-pattaya-thailand/dive-sites/samae-san-islands-dive-sites/
  {
    index: 30,
    name: "Shark Fin Rock",
    region: "Samae San",
    sea,
    habitat: 7,
    description:
      "A thin fin of rock marks the shallow northwest garden. The reef falls away sharply to the southeast, with a second outcrop and a sloping sand bank in the northeast.",
    radius: 94,
    maxDepth: 28,
    // The bank belongs to the sand, not to the coral-covered northeast
    // outcrop. It reaches 25 m on the east and fades into deeper sand.
    bedDepth(x, z) {
      const east =
        smoothstep(x, 15, 39) * (1 - smoothstep(Math.abs(z + 24), 12, 25));
      return 27.4 - east * (13.4 - 11 * smoothstep(x, 35, 63));
    },
    spawn: [-22, 4.4, -10],
    heading: 348,
    pitch: -0.25,
    fog: 0.068,
    reefs: [
      [-4, 1, 40, 43, 16, 5],
      [-8, -4, 24, 27, 6.8, 4],
      [0, 0, 6, 13, -3, 5],
      [-19, -20, 17, 20, 5.5],
      [-34, -14, 15, 14, 7],
      [-25, -35, 16, 13, 9],
      [-41, -31, 12, 9, 12],
      [-48, -7, 14, 15, 14],
      [-39, 11, 13, 18, 12],
      [-24, 21, 17, 18, 10],
      [-12, 32, 12, 15, 14],
      [-14, 49, 9, 12, 21],
      [9, 12, 11, 23, 2, 7],
      [15, 25, 10, 14, 1.5, 12],
      [24, 26, 14, 22, 18, 5],
      [30, 42, 9, 11, 21],
      [28, 5, 13, 12, 14],
      [26, -20, 10, 16, 7.8, 9],
      [49, -8, 9, 13, 22],
      [5, -38, 11, 15, 16],
      [-4, -48, 12, 10, 19],
    ],
    points: [
      ["Staghorn garden", -19, 3.3, -20],
      ["Northwest spurs", -41, 9, -31],
      ["Northeast tower", 26, 5.5, -20],
      ["Sand bank", 59, 21, -25],
      ["Southeast wall", 28, 15, 26],
    ],
  },
  // https://www.divecentrepattaya.com/go-diving-pattaya-thailand/dive-sites/samae-san-islands-dive-sites/
  {
    index: 31,
    name: "Koh Chan South Point",
    region: "Samae San",
    sea,
    habitat: 2,
    description:
      "Follow the reef south from the sheltered bay. Great slabs of fallen cliff lie around the headland, where sea fans and whips face the current.",
    radius: 112,
    maxDepth: 18,
    bedDepth: (x, z) => 10 + 7.5 * smoothstep(z + 0.15 * (x - 12), -16, 40),
    spawn: [20, 4.3, -20],
    heading: 191,
    pitch: -0.24,
    fog: 0.059,
    reefs: [
      [-62, -42, 61, 83, -19, 5],
      [-20, -65, 34, 28, -9, 5],
      [-14, 17, 30, 38, -12, 6],
      [-6, -15, 36, 51, 6.8, 4],
      [-1, -38, 23, 28, 4.7],
      [-6, -13, 17, 22, 3.7],
      [14, -57, 18, 18, 6.5],
      [22, -29, 15, 15, 8],
      [35, -44, 10, 16, 11],
      [18, -8, 15, 20, 6],
      [20, 12, 13, 16, 5.2],
      [15, 29, 17, 20, 7.6],
      [28, 28, 11, 17, 9],
      [30, 46, 12, 15, 11],
      [9, 49, 14, 15, 8.5, 5],
      [-5, 54, 11, 12, 5.8, 5],
      [-18, 59, 10, 13, 6.4, 5],
      [-31, 55, 10, 11, 7.5, 5],
      [3, 67, 10, 12, 11],
      [-16, 72, 9, 10, 12],
      [-37, 66, 12, 11, 11],
      [43, 20, 8, 11, 12],
      [40, -2, 9, 11, 13],
      [-46, 46, 11, 12, 9],
    ],
    points: [
      ["Bay garden", 22, 6, -29],
      ["Eastern ledge", 20, 3, 12],
      ["Sea fan point", 30, 9, 46],
      ["Fallen slabs", 9, 6.2, 49],
      ["Southern spur", -16, 10, 72],
    ],
  },
  // https://www.freedomdive.com/en/dive_location/rayong-hin-ploeng
  // https://www.wisatathailand.id/images/booklet/Diving-Passport-in-Ko-Samet_low.pdf#page=9
  // https://www.padi.com/dive-site/thailand/alhambra-rock/
  {
    index: 32,
    name: "Hin Phloeng",
    region: "Rayong",
    sea,
    habitat: 6,
    description:
      "Red anemones give Fire Rock its name. Cross the saddle between the western and eastern peaks, then follow the steep eastern face down to the fans.",
    radius: 101,
    maxDepth: 30,
    // The east peak carries the anemone bed. The west has the deeper
    // base in FreedomDIVE's account. Other guides differ by several metres.
    bedDepth: (x) => 29.5 - 6.5 * smoothstep(x, -13, 15),
    spawn: [8, 4.8, 13],
    heading: 16,
    pitch: -0.17,
    fog: 0.059,
    reefs: [
      [-21, 2, 31, 41, 17, 4],
      [22, 1, 22, 38, 16.7, 4],
      [-18, 0, 25, 25, 8.3, 3.6],
      [17, 2, 16, 27, 5.7, 6],
      [14, -6, 11, 13, 3.4, 4],
      [18, 12, 12, 13, 7.8, 5],
      [16, -21, 11, 15, 9.5, 5],
      [22, -36, 10, 10, 17],
      [33, -6, 9, 18, 19, 6],
      [38, 13, 10, 14, 22],
      [32, 30, 10, 13, 21],
      [16, 32, 14, 16, 15],
      [2, 36, 13, 11, 17],
      [-12, -7, 13, 15, 4.4],
      [-25, 5, 13, 15, 8],
      [-34, -11, 13, 16, 10],
      [-47, -5, 12, 14, 15],
      [-55, 9, 12, 15, 19],
      [-35, 22, 17, 14, 13],
      [-17, 27, 13, 18, 14],
      [-21, -27, 15, 14, 12],
      [-9, -36, 14, 14, 17],
      [-49, -26, 9, 12, 18],
      [-67, -3, 9, 10, 23],
      [4, -15, 9, 12, 12.6],
    ],
    points: [
      ["Fire Rock", 14, 1.6, -6],
      ["Eastern wall", 33, 15, -6],
      ["South saddle", 2, 14, 36],
      ["Whip coral crest", -12, 2.3, -7],
      ["Western apron", -55, 17, 9],
    ],
  },
  // https://www.tourismthailand.org/Attraction/ko-talu
  // https://www.wisatathailand.id/images/booklet/Diving-Passport-in-Ko-Samet_low.pdf#page=8
  {
    index: 33,
    name: "Koh Talu",
    region: "Rayong",
    sea,
    habitat: 1,
    description:
      "Follow the rocks below the western cliffs. Hin Saphan curves out from the southern cape toward the sand terraces on the sheltered side.",
    radius: 119,
    maxDepth: 14,
    // Sand Terrace lies on a gradual bed. The scattered heads rise out
    // of the slope and the southern rock line curls away from the cape.
    bedDepth(x, z) {
      const east =
        smoothstep(x, 10, 41) * (1 - smoothstep(Math.abs(z), 59, 88));
      return (
        12.5 +
        smoothstep(x, 66, 98) -
        east * (5.5 - 4.8 * smoothstep(x, 36, 74))
      );
    },
    spawn: [-48, 3.6, 17],
    heading: 355,
    pitch: -0.24,
    fog: 0.056,
    reefs: [
      [-1, -29, 38, 75, -14, 6],
      [-13, 19, 22, 43, -10, 5],
      [-25, 49, 10, 22, -4, 6],
      [-36, -6, 16, 78, 8, 4],
      [-48, -65, 11, 13, 5.8],
      [-53, -44, 11, 16, 6.5],
      [-48, -22, 12, 16, 4],
      [-50, 0, 11, 18, 5.2],
      [-46, 23, 9, 13, 5.6],
      [-43, 41, 11, 16, 6],
      [-38, 57, 9, 13, 6.5],
      [-30, 69, 11, 12, 5.9],
      [-26, 77, 9, 13, 4.7],
      [-23, 87, 8, 11, 5.2],
      [-16, 96, 9, 9, 6.5],
      [-5, 100, 11, 8, 8.5],
      [-4, 70, 16, 11, 6.5],
      [12, 57, 16, 13, 4.6],
      [30, 67, 17, 11, 6.5],
      [41, -11, 21, 65, 5.7, 3],
      [36, -40, 16, 19, 4.3],
      [33, 6, 13, 16, 3.8],
      [45, 39, 12, 11, 6.6],
      [61, -27, 8, 12, 8],
      [65, 16, 9, 13, 8],
      [72, 40, 12, 11, 8.5],
      [57, 64, 10, 10, 9],
      [-1, 88, 14, 7, 9.5],
    ],
    points: [
      ["Hin Saphan", -23, 3.1, 87],
      ["Northern rocks", -53, 4, -44],
      ["Cape reef", -4, 4.5, 70],
      ["Sand terrace", 48, 6, 53],
      ["Eastern coral heads", 65, 6, 16],
    ],
  },
  // https://www.kohchangdivers.com/dive-sites.html
  // https://www.kohchangdivers.com/divesiteskohchang
  {
    index: 34,
    name: "Hin Luk Bat",
    region: "Koh Chang",
    sea,
    habitat: 7,
    description:
      "Follow the southern line to the anemones. Three spires rise from a shallow plateau. A separate reef lies across the sand to the southwest.",
    radius: 120,
    maxDepth: 25,
    lineBase: [17, 37],
    // Sand shoals around the main rock. Keep the isolated southwest
    // outcrop separate from the central 17–18 m circuit.
    bedDepth: (x, z) => 17.5 + 7.1 * smoothstep((z - x) * 0.707, 46, 94),
    spawn: [12, 4, 24],
    heading: 343,
    pitch: -0.23,
    fog: 0.059,
    reefs: [
      [0, 0, 47, 43, 12.7, 4],
      [2, 1, 24, 21, 5.1, 5],
      [-5, -3, 7, 8, -2.1, 3],
      [9, -3, 5, 6, 1.2, 4],
      [6, 10, 5, 5, 0.85, 4],
      [-72, 72, 10, 9, 21, 4],
      [-77, 68, 6, 5, 19.5],
      [-69, 78, 5, 4, 22],
      [-15, -11, 9, 12, 5.3, 5],
      [-28, -8, 8, 14, 8.4, 5],
      [-31, 14, 10, 11, 8, 5],
      [-16, 19, 8, 12, 5.5, 5],
      [-3, 28, 9, 13, 6.4, 4],
      [12, 23, 10, 12, 6.5, 4],
      [23, 17, 10, 11, 5.8],
      [29, -2, 12, 15, 7.3],
      [20, -22, 11, 14, 8],
      [3, -25, 12, 14, 6.4],
      [-11, -29, 11, 11, 8],
      [-24, -27, 10, 12, 11],
      [-41, -16, 8, 11, 12.5],
      [-34, 28, 9, 13, 12],
      [-16, 39, 12, 9, 12],
      [17, 37, 10, 8, 11],
      [39, 14, 9, 10, 12],
      [37, -23, 8, 11, 11],
      [8, -41, 13, 8, 12],
    ],
    points: [
      ["Anemone slope", 14, 9, 37],
      ["Eastern blocks", 37, 9, -23],
      ["North crown", 3, 4, -25],
      ["West cut", -22, 9, 4],
      ["Boulder garden", -16, 3.3, 19],
    ],
  },
  // https://www.kohchangdivers.com/dive-sites.html
  // https://www.kohchangdivers.com/divesiteskohchang
  {
    index: 35,
    name: "Hin Raab South",
    region: "Koh Chang",
    sea,
    habitat: 8,
    description:
      "A low rock is surrounded by a broad garden of yellow leather coral. The shallow reef ends in a sandy shelf, with a deeper drop on the southern side.",
    radius: 96,
    maxDepth: 18,
    lineBase: [-26, -7],
    extraLines: [[-49, 8]],
    // Preserve bare sand at the shallow buoy, next to the 6–7 m reef line.
    bedDepth: (x, z) =>
      4.55 + 12.9 * smoothstep(Math.hypot(x + 49, (z - 8) * 1.21), 6, 22),
    spawn: [-23, 3, 9],
    heading: 2,
    pitch: -0.21,
    fog: 0.061,
    reefs: [
      [1, -17, 65, 59, 12.5, 6],
      [3, -4, 36, 27, 6.4, 5],
      [-2, -4, 17, 12, -2.1, 6],
      [-19, -6, 13, 17, 5.5, 5],
      [-28, -11, 9, 15, 5.9, 5],
      [-30, 11, 10, 12, 7.4],
      [-12, 16, 18, 13, 5.6],
      [13, 16, 18, 12, 6],
      [27, 6, 13, 14, 5.7, 4],
      [34, -10, 13, 15, 8.4, 4],
      [23, -26, 18, 14, 7.8],
      [4, -28, 16, 13, 6.3],
      [-15, -26, 14, 11, 7.4],
      [-31, -29, 12, 12, 9],
      [-45, -10, 11, 11, 10],
      [-40, 21, 11, 13, 10],
      [-24, 33, 14, 11, 11.5],
      [0, 30, 16, 14, 10],
      [12, 42, 11, 13, 13],
      [32, 32, 11, 11, 12],
      [43, 17, 11, 13, 11],
      [6, 58, 9, 8, 14.5],
      [-13, 48, 9, 10, 14],
    ],
    points: [
      ["Leather coral garden", -28, 3.7, -11],
      ["Northern shelf", 4, 4, -28],
      ["East corner", 34, 5.6, -10],
      ["Southern drop", 12, 11, 42],
      ["Sand fringe", -40, 8, 21],
    ],
  },
  // https://guide.sensuidive.com/en/dive-site-ko-ngam-yai/
  // https://www.tourismthailand.org/Attraction/ko-ngam-yai-and-ko-ngam-noi
  {
    index: 36,
    name: "Koh Ngam Yai",
    region: "Chumphon",
    sea,
    habitat: 7,
    description:
      "Swim from the southern cliffs to the boulder passage on the eastern reef. Across the cape, anemones spread over the shallow western shelf.",
    radius: 112,
    maxDepth: 16,
    // The western reef ends in sand around 4–5 m, the eastern blocks
    // around 5–7 m. The southern end opens onto a deeper apron.
    bedDepth(x, z) {
      const shelf = 4.75 + 1.8 * smoothstep(x, -12, 17);
      const edge = Math.max(Math.abs(x) - 55, z - 19);
      return shelf + (15.5 - shelf) * smoothstep(edge, 1, 32);
    },
    spawn: [17, 5.4, 34],
    heading: 329,
    pitch: -0.25,
    fog: 0.051,
    reefs: [
      [0, -67, 33, 90, -23, 7],
      [9, -15, 23, 39, -11, 6],
      [-13, -18, 15, 33, -13, 6],
      [-3, 10, 17, 20, -4, 6],
      [0, 18, 32, 27, 10.5, 5],
      [-10, 30, 12, 14, 5.5, 5],
      [9, 31, 11, 14, 6.8, 5],
      [18, 29, 8, 10, 8.5, 5],
      [22, 42, 9, 11, 9.2, 4],
      [5, 46, 12, 9, 8.6, 4],
      [-17, 46, 12, 10, 8.4, 5],
      [-28, 36, 12, 11, 9.3],
      [-32, 16, 11, 18, 3.35],
      [-36, -4, 13, 16, 2.8],
      [-37, -24, 10, 15, 3.2],
      [-45, 19, 9, 12, 10.5],
      [32, -18, 13, 17, 3.9],
      [33, 4, 11, 14, 4.5],
      [36, 22, 13, 14, 8.2],
      [43, 44, 11, 13, 11],
      [46, 0, 12, 16, 10],
      [10, 61, 9, 11, 10.7],
      [-7, 64, 10, 8, 12],
      [-34, 56, 8, 9, 11],
    ],
    points: [
      ["Cliff foot", 33, 2.2, 4],
      ["Eastern blocks", 43, 9, 44],
      ["South boulders", 5, 6.3, 46],
      ["Sand edge", -7, 10, 64],
      ["Western spur", -32, 1.35, 16],
    ],
  },
  // https://guide.sensuidive.com/en/dive-site-hin-pae/
  // https://www.thaioceanacademy.com/chumphon
  {
    index: 37,
    name: "Hin Pae",
    region: "Chumphon",
    sea,
    habitat: 2,
    description:
      "Three small rocks just break the surface north of Koh Ngam Yai. Circle their submerged base among sea whips, then explore the scattered rocks below the reef.",
    radius: 97,
    maxDepth: 24,
    lineBase: [10, 30],
    extraLines: [
      [-39, 9],
      [-8, -31],
      [37, -13],
    ],
    spawn: [10, 6.2, 25],
    heading: 337,
    pitch: -0.17,
    fog: 0.048,
    reefs: [
      [0, 0, 51, 44, 13.5, 5],
      [1, 2, 32, 21, 6.8, 5],
      [-17, -2, 7, 9, -0.18, 4],
      [-1, 4, 9, 8, -0.45, 4],
      [18, -4, 6, 8, -0.4, 4],
      [-22, 10, 13, 17, 5.5],
      [-3, 17, 15, 16, 7.4],
      [14, 17, 13, 16, 8.6],
      [28, 9, 13, 15, 9],
      [31, -10, 14, 16, 8],
      [15, -22, 12, 17, 10],
      [-3, -22, 13, 13, 8],
      [-22, -21, 13, 15, 10],
      [-37, -8, 11, 17, 11],
      [-42, 12, 13, 12, 13],
      [-26, 30, 13, 14, 12],
      [-8, 35, 12, 14, 14],
      [14, 36, 13, 11, 14],
      [37, 29, 11, 13, 15],
      [48, -4, 12, 16, 16],
      [33, -31, 11, 13, 14],
      [12, -45, 10, 12, 17],
      [-17, -41, 12, 11, 16],
      [-44, -28, 11, 12, 15],
      [-53, 23, 8, 10, 18],
      [25, 50, 9, 9, 18],
    ],
    points: [
      ["Three rocks", -3, 5.2, 17],
      ["Western whips", -37, 9, -8],
      ["North slope", -3, 6, -22],
      ["Outer reef", 48, 14, -4],
      ["Deep rubble", 25, 16, 50],
    ],
  },
  {
    index: 38,
    name: "Losin Northwest",
    region: "Losin",
    sea,
    habitat: 1,
    description:
      "Swim west from the beacon across the table coral shelf to the deeper fan garden. On the north side, the rock drops steeply into blue water.",
    radius: 138,
    maxDepth: 40,
    spawn: [10, 6.05, 25],
    heading: 293,
    pitch: -0.32,
    fog: 0.034,
    reefs: losin(48, 54, 138),
    points: [
      ["Central shoulder", 35, 3, 53],
      ["Table coral shelf", 1, 6.7, 15],
      ["Western ridge", -50, 14.4, 54],
      ["Deep fan garden", -81, 23, 11],
      ["Northern spur", 44, 18, 27],
    ],
  },
  {
    index: 39,
    name: "Losin South",
    region: "Losin",
    sea,
    habitat: 1,
    description:
      "Follow the branching coral field south over low rocky fingers. Sand and coral fragments mark the outer edge of the broad southern reef.",
    radius: 139,
    maxDepth: 40,
    spawn: [-15, 7.85, 11],
    heading: 15,
    pitch: -0.25,
    fog: 0.033,
    // Express the fine relief in the same frame as the northwest dive.
    terrainFrame: { seed: 38, east: 48, south: 115 },
    reefs: losin(0, -61, 139),
    points: [
      ["Branching coral field", -11, 7.4, 2],
      ["Southeast shelf", 22, 14, 25],
      ["South rim", 3, 25, 131],
      ["Southwest finger", -82, 13.6, 44],
      ["Western flats", -62, 13, 10],
    ],
  },
];
