// Sources describe broad reef shapes and depth ranges. Individual contours
// and distances are approximations in metres, with east and south positive.
import { MathUtils } from "three";
const { smoothstep } = MathUtils;
const sea = "Andaman Sea";
const phiPhi = "Phi Phi Islands";
const similans = "Similan Islands";

export const andamanSites = [
  // https://www.padi.com/dive-site/thailand/koh-bida-nai-nok-phiphi/
  // https://www.mvgiamani.com/thailand-dive-sites/phi-phi-islands-dive-sites/koh-bida-nok/
  {
    index: 20,
    name: "Koh Bida Nok",
    region: phiPhi,
    sea,
    habitat: 8,
    description:
      "Leave the sheltered southern bay for the long finger of reef on the west side. Follow the limestone wall north, then round the island to the shallow eastern plateau.",
    radius: 115,
    // Shallow southern sand gives way to the deep northern channel.
    maxDepth: 34,
    bedDepth(x, z) {
      const north = smoothstep(-z, 0, 67);
      const bay = smoothstep(z, 35, 53) * (1 - smoothstep(Math.abs(x), 12, 42));
      return 27.5 + 5.8 * north - 7.5 * bay;
    },
    spawn: [-17, 6.6, 46],
    heading: 78,
    pitch: -0.22,
    fog: 0.044,
    reefs: [
      [-5, -10, 35, 48, -21, 7],
      [-19, 20, 16, 21, -6, 6],
      [16, 18, 14, 23, -4, 6],
      [3, 37, 31, 18, 6.3, 3],
      [-8, 47, 15, 12, 8.4],
      [21, 44, 14, 13, 6],
      [30, -5, 20, 46, 4, 4],
      [34, 21, 16, 23, 3.1, 5],
      [42, -26, 13, 16, 8],
      [46, -1, 15, 18, 10],
      [54, 23, 9, 13, 13],
      [31, -49, 17, 13, 15],
      [-31, 35, 16, 20, 9, 3.5],
      [-48, 38, 17, 10, 12, 4],
      [-64, 40, 14, 8, 16],
      [-77, 42, 9, 7, 21],
      [-39, 12, 13, 20, 15, 5],
      [-43, -7, 10, 18, 19, 5],
      [-38, -31, 11, 15, 18, 5],
      [-21, -51, 15, 14, 14],
      [-5, -57, 11, 14, 15, 6],
      [11, -60, 10, 9, 20],
      [-56, 11, 8, 10, 21],
    ],
    points: [
      ["South bay", -8, 6, 47],
      ["Finger Reef", -64, 14, 40],
      ["West wall", -43, 16, -7],
      ["Northern ledge", -5, 12, -57],
      ["Eastern plateau", 34, 1.6, 21],
    ],
  },
  // https://www.padi.com/dive-site/thailand/koh-bida-nai-nok-phiphi/
  // https://www.adventureclubthailand.com/bida-nok-and-bida-nai-dive-sites/
  {
    index: 21,
    name: "Koh Bida Nai",
    region: phiPhi,
    sea,
    habitat: 8,
    description:
      "Trace the island wall from the west to the northeast. Beyond the sandy gap off the southeast corner, Fantasy Reef rises above the deeper shelf.",
    radius: 116,
    maxDepth: 30,
    // A tongue of sand between the coastal and offshore reefs.
    bedDepth(x, z) {
      return (
        26.5 +
        2.8 * smoothstep(-z, 30, 63) -
        2.8 * smoothstep(x, 16, 49) * smoothstep(z, 5, 36)
      );
    },
    spawn: [32, 7, 17],
    heading: 154,
    pitch: -0.21,
    fog: 0.042,
    reefs: [
      [-10, -10, 27, 41, -18, 7],
      [-14, 17, 18, 21, -4, 6],
      [4, -27, 18, 19, -7, 6],
      [-34, -4, 12, 27, 18, 5],
      [-33, -30, 12, 15, 16, 4],
      [-15, -49, 16, 11, 14],
      [4, -47, 12, 12, 17, 4],
      [22, -38, 12, 16, 16, 5],
      [24, -22, 13, 12, 11],
      [16, -5, 15, 22, 5.5, 3],
      [23, 13, 16, 17, 7.5],
      [16, 27, 15, 16, 8],
      [34, 26, 10, 12, 10],
      [2, 37, 15, 13, 12],
      [-22, 37, 15, 13, 14],
      [-32, 21, 15, 14, 13],
      [30, 43, 5, 6, 19],
      [42, 48, 3, 3, 22],
      [68, 42, 17, 17, 19.5, 3],
      [65, 39, 11, 12, 14.9, 3.7],
      [73, 49, 11, 9, 17],
      [81, 36, 7, 8, 22],
      [59, 56, 7, 7, 22],
    ],
    points: [
      ["Eastern slope", 23, 5, 13],
      ["Fantasy Reef", 65, 13, 39],
      ["South shelf", -22, 12, 37],
      ["Western wall", -39, 15, -4],
      ["Northeast wall", 22, 13, -38],
    ],
  },
  // https://www.sunrise-divers.com/dive-sites/anemone-reef-phuket/
  // https://www.kiwidivers.com/scuba-dive-packages/anemone-reef/
  {
    index: 22,
    name: "Anemone Reef",
    region: "Phuket",
    sea,
    habitat: 8,
    description:
      "A submerged limestone ridge runs north to south. Explore the anemones on the northern crown, then drop over the edge to the fans and the sandy foot of the reef.",
    radius: 83,
    maxDepth: 25,
    // Cut a sand channel between the spur and a southeast pinnacle.
    passage(x, z, top) {
      if (z < 15 || z > 50) return top;
      const axis = 10.9 + 1.4 * Math.sin(0.19 * z);
      const cut =
        smoothstep(z, 15, 24) *
        (1 - smoothstep(z, 41, 50)) *
        (1 - smoothstep(Math.abs(x - axis), 1.65, 4.7));
      return top + cut * Math.min(0, -24.35 - top);
    },
    spawn: [1, 4, -35],
    heading: 187,
    pitch: -0.2,
    fog: 0.049,
    reefs: [
      [1, 4, 23, 52, 18, 3.8],
      [-1, -22, 13, 17, 5.6, 4],
      [-6, -7, 12, 15, 7.8, 4],
      [8, -10, 9, 15, 9.2, 4],
      [2, 7, 12, 14, 9, 4],
      [-4, 21, 13, 15, 11, 4],
      [3, 35, 9, 14, 15, 4],
      [1, 48, 8, 8, 18],
      [-13, 34, 8, 10, 17],
      [-16, 8, 10, 13, 14],
      [-16, -18, 8, 11, 14],
      [-13, -34, 6, 8, 16],
      [11, -30, 8, 12, 12],
      [17, -10, 9, 10, 15],
      [15, 11, 9, 13, 16],
      [23, 23, 6, 7, 19],
      [19, 33, 8, 11, 16.2, 4],
      [18, 42, 6, 6, 19],
      [33, 4, 6, 5, 20],
      [-27, -12, 5, 7, 20],
    ],
    points: [
      ["Anemone crown", -1, 3.5, -22],
      ["Western fans", -16, 12, 8],
      ["Southern spur", 3, 13, 35],
      ["Sandy apron", 26, 18, 10],
      ["East shoulder", 11, 10, -30],
    ],
  },
  // https://www.kiwidivers.com/scuba-dive-packages/koh-doc-mai/
  // https://www.acdcdivingphuket.com/en/koh-doc-mai
  {
    index: 23,
    name: "Koh Dok Mai",
    region: "Phuket",
    sea,
    habitat: 0,
    description:
      "A tall limestone island divides two very different reefs. The eastern face falls almost vertically to sand, while the west side descends in a series of coral ledges.",
    radius: 117,
    maxDepth: 32,
    // Lower the sill of the deeper east cavern.
    passage(x, z, top) {
      if (x < 31 || x > 44 || Math.abs(z + 2) > 6) return top;
      const cut =
        smoothstep(x, 31, 34) *
        (1 - smoothstep(x, 40, 44)) *
        (1 - smoothstep(Math.abs(z + 2), 1.8, 6));
      return top + cut * Math.min(0, -24.5 - top);
    },
    spawn: [35, 14, 27],
    heading: 338,
    pitch: -0.19,
    fog: 0.052,
    reefs: [
      [0, 0, 33, 68, -26, 9],
      [-12, 24, 26, 40, -11, 7],
      [12, -33, 21, 30, -16, 8],
      [1, 0, 43, 80, 20.8, 6],
      [28, 34, 9, 19, 16, 6],
      [34, 8, 8, 17, 21, 6],
      [34, -16, 9, 15, 19, 6],
      [31, -44, 10, 18, 18, 6],
      [18, -63, 9, 11, 17, 5],
      [-3, -70, 16, 10, 15, 4],
      [-20, -52, 15, 16, 12],
      [-32, -27, 17, 23, 9, 4],
      [-40, 1, 18, 23, 8, 4],
      [-39, 27, 14, 19, 10, 4],
      [-28, 51, 18, 15, 12],
      [-49, -23, 16, 16, 16],
      [-55, 7, 14, 19, 17],
      [-49, 36, 13, 14, 18],
      [-65, -8, 9, 9, 23],
      [-60, 30, 6, 7, 22],
      [-12, 66, 15, 16, 15],
      [10, 68, 11, 13, 18],
    ],
    points: [
      ["East wall", 34, 17, 8],
      ["Northern ledge", 18, 15, -63],
      ["West garden", -40, 6, 1],
      ["Outer boulders", -60, 20, 30],
      ["South corner", -12, 13, 66],
    ],
  },
  // https://www.sunrise-divers.com/dive-sites/similan-islands/
  // https://thailanddiveandsail.com/diving-similan-islands/christmas-point/
  {
    index: 24,
    name: "Christmas Point",
    region: similans,
    sea,
    habitat: 3,
    description:
      "At the northwest corner of Island Nine, granite blocks spill down a staircase of sandy channels. Follow the southwest gullies to the deep western edge.",
    radius: 108,
    maxDepth: 40,
    // Small arch, then triangular tunnel opening into the cross-channel.
    passage(x, z, top) {
      if (x < -18 || x > 8 || z < 17 || z > 48) return top;
      const north = smoothstep(35 - z, 0, 11);
      const lane =
        (1 - smoothstep(Math.abs(x), 2.3, 5.4)) *
        smoothstep(z, 17, 23) *
        (1 - smoothstep(z, 41, 48));
      const channel =
        (1 - smoothstep(Math.abs(z - 23), 1.7, 4.2)) *
        smoothstep(x, -18, -10) *
        (1 - smoothstep(x, 1, 8));
      return (
        top + Math.max(lane, channel) * Math.min(0, -21.8 - 3.2 * north - top)
      );
    },
    spawn: [17, 10, -18],
    heading: 222,
    pitch: -0.2,
    fog: 0.033,
    reefs: [
      [71, 55, 48, 43, -17, 5],
      [48, 30, 31, 26, -4, 6],
      [24, 10, 18, 22, 7, 4],
      [25, -28, 13, 15, -2, 5],
      [38, -35, 11, 14, 8, 4],
      [12, -29, 9, 14, 11, 5],
      [2, -19, 10, 13, 14, 4],
      [11, -5, 8, 11, 13, 5],
      [-4, -4, 10, 9, 18, 5],
      [-16, -17, 9, 12, 18, 5],
      [-28, -27, 9, 14, 22, 4],
      [-12, 10, 9, 11, 17, 5],
      [4, 17, 12, 11, 16, 4],
      [-2, 32, 9, 11, 20, 4],
      [-27, 9, 9, 11, 20, 5],
      [-33, 26, 11, 12, 22, 4],
      [-17, 28, 8, 13, 24, 5],
      [-41, -8, 9, 14, 24, 5],
      [-48, 14, 9, 11, 25],
      [-49, 39, 11, 12, 28],
      [-63, 19, 9, 14, 30],
      [-15, 48, 11, 10, 27],
      [15, 41, 12, 15, 20],
      [47, -14, 10, 14, 14],
      [-8, 9, 55, 62, 26, 4],
    ],
    points: [
      ["Northeast pinnacle", 38, 6, -35],
      ["Granite saddle", 2, 11, -19],
      ["Central gully", -18, 21, 6],
      ["Southwest blocks", -33, 20, 26],
      ["Western drop", -63, 28, 19],
    ],
  },
  // https://ksaliveaboard.com/divesite/east-of-eden/
  // https://thailandliveaboards.com/thailand-dive-sites/similan-islands/east-of-eden/
  {
    index: 25,
    name: "East of Eden",
    region: similans,
    sea,
    habitat: 2,
    description:
      "Follow the eastern slope of Island Seven past the northern staghorn beds. A towering coral head stands halfway down the reef, above fans at the edge of the sand.",
    radius: 129,
    maxDepth: 36,
    // The great coral head stands on a sandy bench above the deep edge.
    bedDepth(x, z) {
      const shoulder = 1 - smoothstep(Math.abs(z + 2), 13, 33);
      return 35.3 - shoulder * (11 - 11 * smoothstep(x, 32, 53));
    },
    spawn: [15, 9, 11],
    heading: 21,
    pitch: -0.18,
    fog: 0.032,
    reefs: [
      [-87, 0, 47, 136, -14, 4],
      [-41, -4, 49, 117, 5.4, 2.6],
      [-18, -68, 27, 32, 6.8],
      [-7, -52, 24, 28, 9],
      [5, -28, 21, 29, 14],
      [-5, 5, 21, 30, 11.5],
      [1, 38, 25, 34, 10],
      [7, 70, 22, 31, 13],
      [-15, 86, 22, 22, 8],
      [19, 0, 12, 13, 20, 3],
      [20, -2, 8, 9, 12.2, 5],
      [30, 11, 6, 7, 17, 4],
      [24, -15, 7, 7, 19],
      [39, 0, 6, 8, 22],
      [44, 14, 7, 9, 26],
      [24, -44, 16, 18, 19],
      [29, -65, 13, 16, 22],
      [11, -82, 16, 18, 14],
      [15, 32, 12, 18, 17],
      [29, 49, 15, 20, 19],
      [33, 76, 13, 17, 22],
      [49, 55, 7, 12, 26],
      [46, -47, 8, 10, 25],
      [-4, 96, 11, 14, 15],
    ],
    points: [
      ["Northern staghorns", -18, 4.5, -68],
      ["Reef slope", 5, 12, -28],
      ["Great coral head", 20, 9.5, -2],
      ["Sea fan fringe", 49, 24, 55],
      ["South garden", -15, 5.5, 86],
    ],
  },
  // https://similandivecenter.com/info/dive-sites/similan-islands/boulder-city/
  // https://www.similandivingtours.com/dive-sites/similan-islands/boulder-city
  {
    index: 26,
    name: "Boulder City",
    region: similans,
    sea,
    habitat: 3,
    description:
      "Three groups of submerged granite blocks rise from open sand. Enter from the north and cross the broad channels toward the deeper southern towers.",
    radius: 119,
    maxDepth: 40,
    bedDepth(x, z) {
      return 35.6 + 3.8 * smoothstep(z + 0.12 * x, -44, 48);
    },
    spawn: [-6, 15, -43],
    heading: 333,
    pitch: -0.24,
    fog: 0.035,
    reefs: [
      [-13, -54, 21, 18, 22, 4],
      [-12, -55, 10, 11, 17.4, 5],
      [-24, -62, 9, 11, 21, 5],
      [-3, -66, 10, 10, 20, 4],
      [-22, -44, 9, 8, 23],
      [-32, -51, 8, 8, 24],
      [5, -48, 8, 10, 25, 5],
      [-36, -72, 7, 9, 28],
      [0, -1, 22, 15, 23, 5],
      [-4, 0, 10, 13, 12.7, 5],
      [8, -8, 8, 9, 17, 5],
      [-16, -8, 8, 10, 16, 5],
      [13, 9, 9, 11, 19, 5],
      [-9, 13, 9, 7, 22],
      [24, -6, 7, 10, 24],
      [-28, 3, 7, 8, 23],
      [14, 61, 20, 16, 28, 4],
      [11, 58, 10, 10, 20, 5],
      [23, 59, 9, 11, 23, 5],
      [3, 62, 8, 9, 25, 4],
      [15, 72, 10, 9, 27],
      [34, 48, 8, 10, 27],
      [28, 77, 7, 8, 30],
      [40, 61, 6, 7, 31],
      [-6, 46, 7, 8, 29],
    ],
    points: [
      ["North blocks", -12, 15, -55],
      ["Sand channel", -8, 31, -28],
      ["Highest tower", -4, 10, 0],
      ["Eastern steps", 24, 22, -6],
      ["South blocks", 11, 18, 58],
    ],
  },
  // https://www.padi.com/dive-site/thailand/south-tip/
  // https://www.mvgiamani.com/thailand-dive-sites/racha-islands-dive-sites/racha-noi-south-tip/
  {
    index: 27,
    name: "Racha Noi South Tip",
    region: "Racha Noi",
    sea,
    habitat: 1,
    description:
      "A chain of granite pinnacles trails south from Racha Noi. Look above the shallower ledge for mantas before following the rocks down the outer slope.",
    radius: 125,
    maxDepth: 50,
    spawn: [6, 10, -20],
    heading: 219,
    pitch: -0.24,
    fog: 0.031,
    reefs: [
      [0, -100, 38, 45, -18, 5],
      [-8, -71, 27, 29, -4, 4],
      [3, -49, 21, 24, 9.5, 5],
      [1, -6, 33, 69, 27, 3],
      [-3, -28, 16, 20, 14, 4],
      [10, -13, 13, 17, 16, 4],
      [-7, -5, 14, 19, 12.7, 6],
      [3, 13, 13, 16, 18.25, 6],
      [-4, 34, 14, 16, 20, 4],
      [5, 52, 12, 16, 24],
      [3, 70, 10, 11, 30],
      [12, 84, 8, 10, 36],
      [-21, -23, 12, 19, 18],
      [-29, -1, 14, 19, 21],
      [-25, 19, 13, 13, 23],
      [-38, 12, 11, 14, 27],
      [-34, 41, 12, 17, 30],
      [23, -26, 10, 12, 22, 5],
      [20, 4, 9, 13, 21, 5],
      [20, 27, 8, 13, 26, 5],
      [17, 44, 9, 15, 30],
    ],
    points: [
      ["North ledge", -3, 12, -28],
      ["Manta station", -7, 11, -5],
      ["Western fans", -29, 19, -1],
      ["South pinnacle", -4, 18, 34],
      ["Outer slope", 3, 27.5, 70],
    ],
  },
  // https://blueplanetdivers.net/scuba-diving/our-day-trips/day-trip-shallow-sites/koh-haa/
  // https://www.diveandrelax.com/koh-lanta-dive-sites/diving-koh-haa/
  {
    index: 28,
    name: "Koh Haa Lagoon",
    region: "Koh Haa",
    sea,
    habitat: 8,
    description:
      "Three limestone islands frame a sheltered lagoon. Swim from the shallows at Island Three toward the sandy pass between Islands Two and Four, then explore the outer walls.",
    radius: 122,
    maxDepth: 35,
    // Expose seabed in the pass to keep the sandbank free of rock and coral.
    bedDepth(x, z) {
      const bank =
        (1 - smoothstep(Math.abs(z - 1), 2.9, 12.8)) * smoothstep(x, 10, 25);
      return 34.3 - bank * (1 - smoothstep(x, 29, 83)) * 22.3;
    },
    passage(x, z, top) {
      if (x < 15 || x > 83 || Math.abs(z - 1) > 10) return top;
      const sand =
        smoothstep(x, 15, 28) * (1 - smoothstep(Math.abs(z - 1), 2.9, 10));
      const bottom = -12.0 - 22.3 * smoothstep(x, 29, 83);
      return top + sand * Math.min(0, bottom - top);
    },
    spawn: [-15, 3.5, 7],
    heading: 48,
    pitch: -0.31,
    fog: 0.034,
    reefs: [
      [-75, -3, 38, 83, -17, 5],
      [-55, -48, 27, 34, -10, 5],
      [-55, 52, 24, 28, -7, 4],
      [-10, 0, 67, 77, 6.8, 5],
      [-27, -32, 15, 17, 4.4],
      [-26, 38, 13, 16, 5.7],
      [-7, -8, 7, 8, 5.8],
      [9, 19, 7, 6, 6.4],
      [-4, 33, 6, 8, 7.5],
      [34, -36, 19, 22, -13, 6],
      [28, -31, 31, 34, 12, 4],
      [31, -11, 10, 12, 8.8],
      [15, -42, 12, 12, 7],
      [48, -57, 13, 16, 12],
      [55, -29, 15, 19, 14],
      [66, -9, 11, 13, 17],
      [65, -49, 11, 13, 19],
      [33, 38, 17, 22, -15, 8],
      [36, 37, 24, 31, 21, 5],
      [15, 38, 10, 16, 10],
      [31, 17, 10, 11, 9],
      [17, 60, 13, 17, 11],
      [46, 63, 12, 12, 18],
      [55, 35, 11, 18, 22.2, 5],
      [68, 36, 13, 22, 27],
      [77, 40, 10, 17, 31],
      [68, 46, 11, 14, 28],
    ],
    points: [
      ["Island Three shallows", -27, 2.5, -32],
      ["Lagoon coral head", -7, 3.5, -8],
      ["Island Two slope", 55, 12, -29],
      ["Sand pass", 40, 10, 1],
      ["Island Four wall", 55, 20, 35],
    ],
  },
  // https://www.diveandrelax.com/koh-lanta-dive-sites/diving-koh-rok/
  {
    index: 29,
    name: "Lak Siam",
    region: "Koh Rok",
    sea,
    habitat: 2,
    description:
      "Follow the long eastern reef at Lak Siam from the shallow fire coral garden to the deeper line of sea fans. The rocky southern bay ends in a steep drop.",
    radius: 142,
    maxDepth: 23,
    // Gentler upper slope north of the abrupt drop beside the southern bay.
    bedDepth(x, z) {
      const edge = smoothstep(x - 1.5 * Math.sin(0.13 * z), 8, 43);
      return 22.3 - (1 - smoothstep(z, 57, 81)) * (1 - edge) * 8.5;
    },
    spawn: [0, 6, -3],
    heading: 348,
    pitch: -0.26,
    fog: 0.036,
    reefs: [
      [-83, -7, 52, 153, -5, 4],
      [-36, -13, 43, 142, 3.5, 2.3],
      [-21, -88, 19, 32, 4.7],
      [-5, -83, 21, 32, 8],
      [-11, -49, 25, 31, 6],
      [-4, -18, 22, 30, 7.7],
      [-10, 16, 23, 29, 6.4],
      [-5, 51, 23, 30, 7.8],
      [11, -55, 16, 28, 11.5],
      [14, -13, 19, 33, 12],
      [16, 24, 19, 29, 13],
      [16, 55, 16, 24, 12],
      [29, -90, 10, 18, 16],
      [31, -57, 12, 21, 15],
      [33, -26, 11, 19, 16],
      [35, 6, 12, 20, 16],
      [33, 34, 12, 19, 15.5],
      [33, 59, 12, 17, 16],
      [-10, 88, 42, 38, 8, 4],
      [-28, 78, 14, 19, 5.3],
      [-4, 83, 11, 12, 6.8],
      [12, 93, 12, 14, 7.5],
      [25, 87, 12, 18, 9.4, 6],
      [35, 97, 7, 9, 17],
      [-20, 110, 11, 12, 12],
      [0, 114, 11, 12, 13],
    ],
    points: [
      ["Fire coral garden", -21, 2.5, -88],
      ["Northern shelf", 11, 9, -55],
      ["Sea fan line", 35, 14, 6],
      ["South bay", -4, 5, 83],
      ["Rocky drop", 35, 15, 97],
    ],
  },
];
