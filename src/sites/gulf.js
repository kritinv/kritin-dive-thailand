// Distances and depths in metres. Site guides inform the arrangement and
// relief. Horizontal offsets and individual boulders are approximations.
import { MathUtils } from "three";

const { smoothstep } = MathUtils;
const region = "Koh Tao";
const sea = "Gulf of Thailand";

export const gulfSites = [
  // https://kohtaothailand.com/dive-sites/southwest-pinnacle/
  // https://www.blackturtledive.com/blog/3-best-deep-dive-sites-on-koh-tao/
  {
    index: 12,
    name: "Southwest Pinnacle",
    region,
    sea,
    habitat: 6,
    description:
      "Seven granite summits rise through the blue. Follow the eastern ridge, then cross the open sand to the isolated Secret Pinnacle in the southeast.",
    radius: 137,
    maxDepth: 30,
    // The main cluster rises from a shoulder. Let the sand fall away to
    // the southeast instead of giving all seven towers a common drop.
    bedDepth: (x, z) => 22 + 7.5 * smoothstep(Math.hypot(x, 0.64 * z), 14, 53),
    spawn: [-6, 7.7, 18],
    heading: 16,
    pitch: -0.16,
    fog: 0.036,
    reefs: [
      [0, 0, 30, 44, 23, 4],
      [0, 0, 14, 15, 5.8, 3.9],
      [-11, 6, 9, 12, 11, 4],
      [-5, -21, 12, 13, 10, 4],
      [-9, -37, 9, 12, 15, 3.6],
      [-2, -46, 6, 7, 21],
      [-20, -19, 9, 8, 20],
      [-21, 0, 7, 10, 18],
      [-15, 18, 7, 9, 20],
      [15, -2, 11, 12, 13, 4],
      [29, 6, 9, 13, 16, 4],
      [20, 12, 8, 9, 19],
      [3, 22, 12, 13, 11, 4],
      [10, 39, 9, 13, 17, 4],
      [0, 42, 9, 9, 21],
      [31, 23, 9, 8, 24],
      [45, 19, 5, 4, 26],
      [63, 29, 4, 5, 27],
      [94, 44, 18, 16, 22, 3],
      [96, 44, 9, 11, 14, 4],
      [86, 51, 7, 8, 19],
      [106, 39, 5, 9, 22],
    ],
    points: [
      ["Anemone crown", 0, 4, 0],
      ["North spire", -9, 13, -37],
      ["East ridge", 29, 14, 6],
      ["Secret Pinnacle", 96, 12, 44],
      ["Southern towers", 10, 15, 39],
    ],
  },
  // https://www.blackturtledive.com/koh-tao-dive-sites/white-rock/
  // https://islatortugadivers.com/en/dive-sites/white-rock/
  {
    index: 13,
    name: "White Rock",
    region,
    sea,
    habitat: 7,
    description:
      "The pale cap of Hin Kao nearly breaks the surface. Swim south through the patchwork of coral gardens and sand to the deeper boulders.",
    radius: 96,
    maxDepth: 24,
    // The shallow central gardens lie between two distinct rock groups.
    // On the west the bottom descends past 20 m.
    bedDepth: (x, z) =>
      12 +
      5 * smoothstep(Math.hypot(x, z * 0.65), 14, 43) +
      6.5 * smoothstep(-x, 16, 44),
    spawn: [-4, 7, 2],
    heading: 352,
    pitch: -0.19,
    fog: 0.042,
    reefs: [
      [-4, -32, 33, 32, 13, 3.7],
      [-8, -33, 15, 17, 5.4, 3.1],
      [-9, -37, 6, 7, 1.8, 4],
      [-1, -46, 8, 11, 7],
      [-21, -27, 9, 13, 8, 4],
      [-11, -16, 9, 11, 9.5],
      [14, -26, 10, 10, 9],
      [21, -40, 8, 9, 12],
      [-31, -46, 8, 8, 15],
      [-2, -6, 8, 7, 10],
      [10, -7, 6, 6, 12],
      [-18, -2, 7, 6, 13],
      [5, 10, 10, 8, 9.35],
      [-11, 11, 7, 8, 13],
      [22, 2, 7, 11, 14],
      [5, 38, 33, 31, 16, 4],
      [1, 30, 12, 11, 9, 4],
      [14, 43, 14, 17, 8.8, 4],
      [-8, 45, 10, 12, 11, 4],
      [25, 28, 7, 9, 13],
      [-20, 30, 9, 8, 12],
      [-18, 55, 6, 7, 16],
      [6, 62, 8, 9, 15],
      [25, 58, 7, 6, 18],
    ],
    points: [
      ["Hin Kao cap", -9, 3, -29],
      ["Western boulders", -21, 6, -27],
      ["Coral garden", 5, 7, 10],
      ["South pinnacle", 14, 6, 43],
      ["Deep ledge", 6, 13, 62],
    ],
  },
  // https://www.blackturtledive.com/koh-tao-dive-sites/green-rock/
  // https://kohtaothailand.com/dive-sites/green-rock/
  {
    index: 14,
    name: "Green Rock",
    region,
    sea,
    habitat: 7,
    description:
      "Granite blocks form narrow gullies off Koh Nang Yuan. Look north for the sandy triggerfish nesting area and northwest for the deeper Blue Rock.",
    radius: 94,
    maxDepth: 28,
    // The sand around the central stack is shallower than Blue Rock's
    // base. Shallow, uneven bowls mark the triggerfish pits to the north.
    bedDepth(x, z) {
      const slope = smoothstep(-x - z, 26, 91);
      const edge = smoothstep(Math.hypot(x, z), 69, 92);
      const slot = Math.hypot((x - 6) / 8, (z - 10) / 13);
      let bed =
        20.2 + 5.9 * slope + 1.4 * edge + 5 * (1 - smoothstep(slot, 0.3, 1));
      if (z < -23 && z > -35 && Math.abs(x + 4) < 10) {
        const a = Math.hypot(x + 4, z + 28);
        const b = Math.hypot((x - 1) * 0.91, z + 29);
        const c = Math.hypot(x + 7.7, (z + 31.4) * 1.14);
        bed += 0.85 * (1 - smoothstep(Math.min(a, b, c), 0, 2.2));
      }
      return bed;
    },
    spawn: [5, 7, 21],
    heading: 336,
    pitch: -0.15,
    fog: 0.043,
    reefs: [
      [1, 3, 27, 24, 17, 5],
      [-4, 0, 9, 10, 5, 5],
      [-5, -4, 4, 4, 2.35, 4],
      [7, -8, 7, 10, 7, 5],
      [-16, -7, 6, 9, 10, 5],
      [-15, 7, 8, 6, 9, 5],
      [0, 14, 8, 6, 10, 5],
      [13, 7, 7, 9, 8, 5],
      [22, -4, 6, 9, 12, 5],
      [-25, 0, 5, 6, 15],
      [7, -23, 6, 5, 20],
      [-16, -23, 6, 4, 21],
      [-3, -37, 6, 4, 22],
      [-29, -27, 6, 7, 21],
      [-45, -46, 12, 11, 20, 3.8],
      [-48, -45, 6, 6, 17, 4],
      [-54, -37, 5, 7, 22],
      [60, 52, 51, 31, -12, 4],
      [44, 33, 30, 19, 6, 4],
      [26, 25, 13, 12, 9],
      [12, 39, 12, 10, 12],
      [46, 11, 10, 12, 11],
      [63, 5, 15, 11, 8],
    ],
    points: [
      ["Granite crown", -4, 3, 3],
      ["Triggerfish pits", -4, 18, -28],
      ["Blue Rock", -48, 15, -45],
      ["West gully", -16, 12, 1],
      ["Nang Yuan reef", 26, 7, 25],
    ],
  },
  // https://www.padi.com/dive-site/thailand/japanese-gardens-2/
  // https://kohtaothailand.com/dive-sites/japanese-gardens/
  {
    index: 15,
    name: "Japanese Gardens",
    region,
    sea,
    habitat: 8,
    description:
      "East of the Nang Yuan sandbar, shallow coral heads stand like islands in pale sand. Follow the winding gaps to the deeper eastern fringe.",
    radius: 108,
    maxDepth: 15,
    // Opposite the sandbar the bottom rises into the protected shallows.
    // The bare sand between coral heads deepens towards the open east.
    bedDepth: (x) => 5.5 + 8.7 * smoothstep(x, -47, 75),
    spawn: [-21, 2.5, 9],
    heading: 66,
    pitch: -0.33,
    fog: 0.04,
    reefs: [
      [-61, -59, 43, 43, -12, 4],
      [-56, 54, 44, 39, -11, 4],
      [-74, -1, 41, 57, -0.3, 3],
      [-45, -26, 32, 20, 3.4],
      [-36, 33, 23, 19, 4.1],
      [-31, -4, 19, 18, 5],
      [-20, -16, 7, 9, 3.3],
      [-11, 4, 8, 7, 4.7],
      [-16, 21, 7, 8, 4.3],
      [-3, -31, 15, 13, 6],
      [9, -44, 10, 15, 6],
      [-10, -55, 18, 13, 5],
      [9, -17, 9, 10, 5.6],
      [12, 2, 7, 8, 6.1],
      [0, 15, 10, 7, 5.2],
      [15, 22, 8, 9, 7],
      [-4, 40, 15, 11, 6.5],
      [6, 56, 9, 12, 8],
      [27, 42, 12, 10, 8],
      [30, -26, 11, 11, 8.2],
      [31, -5, 8, 8, 7.5],
      [38, 13, 13, 10, 8],
      [49, -17, 8, 11, 10],
      [56, 6, 7, 8, 10.5],
      [56, 30, 8, 8, 11],
    ],
    points: [
      ["Sandbar reef", -31, 2, -4],
      ["North garden", -3, 3, -31],
      ["Coral heads", 12, 4, 2],
      ["Eastern fringe", 56, 8, 6],
      ["Southern garden", -4, 4, 40],
    ],
  },
  // https://www.padi.com/dive-site/thailand/shark-island/
  // https://kohtaothailand.com/dive-sites/shark-island/
  {
    index: 16,
    name: "Shark Island",
    region,
    sea,
    habitat: 8,
    description:
      "Circle the granite islet from the shallow coral garden. The southeastern boulders give way to a long sandy slope.",
    radius: 106,
    maxDepth: 28,
    bedDepth: (x, z) => 16.4 + 11 * smoothstep(x * 0.66 + z * 0.75, 42, 63),
    spawn: [-34, 7, -11],
    heading: 6,
    pitch: -0.25,
    fog: 0.041,
    reefs: [
      [0, 0, 41, 54, 14.9, 4],
      [-7, -12, 18, 25, -11, 4],
      [8, 9, 17, 23, -8, 4],
      [-6, 17, 13, 14, -2, 4],
      [-4, -37, 18, 14, 4.5, 3.7],
      [-16, -45, 11, 13, 7],
      [-28, -28, 12, 15, 8],
      [-31, -6, 10, 14, 9.4],
      [-29, 14, 12, 14, 6.5],
      [-24, 35, 14, 12, 10.5],
      [-8, 44, 12, 15, 9],
      [10, 37, 13, 13, 7.8],
      [23, 27, 9, 11, 10, 5],
      [29, 9, 10, 12, 9, 5],
      [26, -10, 11, 10, 11, 5],
      [19, -28, 11, 13, 7, 5],
      [34, -32, 6, 9, 14],
      [44, -11, 8, 7, 15],
      [40, 18, 9, 9, 16, 4],
      [34, 39, 8, 11, 17, 4],
      [20, 54, 9, 8, 17],
      [49, 55, 7, 7, 23],
      [-45, -21, 10, 12, 13],
      [-49, 18, 9, 10, 14],
    ],
    points: [
      ["North garden", -16, 5, -45],
      ["East boulders", 26, 8, -10],
      ["Southeast slope", 49, 21, 55],
      ["Southern point", -8, 7, 44],
      ["Western ledge", -29, 4, 14],
    ],
  },
  // https://www.padi.com/dive-site/thailand/aow-leuk/
  // https://www.blackturtledive.com/koh-tao-dive-sites/aow-leuk/
  {
    index: 17,
    name: "Aow Leuk",
    region,
    sea,
    habitat: 8,
    description:
      "Swim the two arms of this sheltered bay. A broad stretch of sand separates the shallow north reef from the boulders at Hin Ngam.",
    radius: 122,
    maxDepth: 19,
    // Different guides describe the shallow training reef and the deeper
    // sand farther out. A broad channel joins the two depth bands.
    bedDepth: (x, z) =>
      7.5 + 10.9 * smoothstep(x - 0.25 * Math.abs(z - 3), -42, 70),
    spawn: [-22, 2.8, -26],
    heading: 83,
    pitch: -0.32,
    fog: 0.043,
    reefs: [
      [-83, -44, 47, 73, -8, 4],
      [-91, 34, 52, 64, -7, 4],
      [-66, -5, 29, 45, 2, 2],
      [-31, -65, 57, 32, -5, 4],
      [22, -63, 44, 26, -4, 4],
      [60, -53, 32, 19, -2, 3],
      [-31, -34, 24, 17, 3.2],
      [-9, -32, 14, 13, 4.1],
      [13, -31, 17, 11, 5.9],
      [33, -36, 14, 14, 5.4],
      [50, -29, 15, 12, 7],
      [70, -27, 12, 12, 8.4],
      [84, -18, 7, 9, 10.9],
      [-38, 48, 35, 27, -5, 4],
      [-9, 67, 37, 29, -4, 3],
      [31, 77, 35, 22, -2, 4],
      [-31, 22, 18, 13, 3.8],
      [-10, 32, 16, 14, 5.1],
      [8, 45, 15, 12, 4.4],
      [26, 50, 14, 13, 5.8],
      [44, 55, 12, 12, 6.7],
      [59, 49, 11, 12, 7.5],
      [70, 58, 8, 8, 11],
      [-26, 2, 7, 7, 6.6],
      [18, 27, 6, 7, 10],
      [45, 38, 6, 8, 10],
    ],
    points: [
      ["North reef", -9, 2.5, -32],
      ["Aow Leuk Point", 70, 6, -27],
      ["Open sand", 5, 9.5, 5],
      ["Hin Ngam", 59, 5, 49],
      ["Inner reef", -31, 1.5, 22],
    ],
  },
  // https://www.padi.com/dive-site/thailand/hin-wong/
  // https://www.youtube.com/watch?v=YLZl_SAZGLw
  {
    index: 18,
    name: "Hin Wong Pinnacle",
    region,
    sea,
    habitat: 7,
    description:
      "Start above the flat southern summit. The long ridge splits into rocky fingers in the north, with patches of soft coral on the deeper ledges.",
    radius: 104,
    maxDepth: 31,
    bedDepth: (x, z) => 29.5 + 1.0 * smoothstep(Math.hypot(x, z), 46, 82),
    spawn: [-3, 5, 35],
    heading: 3,
    pitch: -0.26,
    fog: 0.052,
    reefs: [
      [0, -4, 31, 60, 23, 4],
      [-1, 28, 18, 17, 10.4, 7],
      [4, 12, 15, 17, 12, 4],
      [-14, 17, 9, 14, 15, 4],
      [17, 23, 11, 12, 16, 5],
      [-5, 44, 12, 9, 18],
      [0, -8, 13, 17, 13, 4],
      [-13, -19, 10, 13, 16, 4],
      [10, -22, 10, 15, 17, 5],
      [-13, -40, 11, 15, 18],
      [7, -46, 9, 16, 21, 4],
      [2, -60, 9, 10, 26],
      [-27, -32, 10, 11, 23],
      [-30, -10, 9, 13, 22, 4],
      [-31, 14, 7, 9, 25],
      [29, 1, 11, 13, 22],
      [38, -15, 9, 11, 25],
      [45, -24, 7, 8, 29],
      [37, 23, 8, 7, 24],
      [-42, 25, 9, 9, 30],
      [19, 47, 10, 9, 25],
    ],
    points: [
      ["Tabletop", -1, 8, 28],
      ["Central ridge", 0, 11, -8],
      ["Northern fingers", -13, 16, -40],
      ["Deep coral ledge", 38, 23, -15],
      ["Western shelf", -31, 23, 14],
    ],
  },
  // https://kohtaothailand.com/dive-sites/laem-thian/
  // https://www.blackturtledive.com/koh-tao-dive-sites/laem-thian/
  {
    index: 19,
    name: "Laem Thian",
    region,
    sea,
    habitat: 7,
    description:
      "Cross the maze of granite gullies on the north side of the headland. Round the cape toward the offshore pinnacle and finish in the sheltered southern bay.",
    radius: 120,
    maxDepth: 35,
    // Separate the sheltered bay, the cave apron and the outer point.
    bedDepth(x, z) {
      const shelter = smoothstep(z, 16, 46) * (1 - smoothstep(x, 18, 67));
      const gully =
        8 * (1 - smoothstep(Math.hypot((x - 27) / 10, (z + 32) / 18), 0.3, 1));
      return (
        21 -
        shelter * 6.4 +
        13.5 * smoothstep(Math.hypot(x, z), 63, 112) +
        gully
      );
    },
    spawn: [1, 9, -34],
    heading: 77,
    pitch: -0.23,
    fog: 0.043,
    reefs: [
      [-80, -13, 54, 82, -17, 5],
      [-48, -3, 39, 36, -9, 4],
      [-20, 2, 34, 25, -8, 4],
      [11, 1, 21, 16, -3, 4],
      [24, 6, 14, 14, 5, 4],
      [-14, -32, 27, 20, 16, 4],
      [-18, -25, 9, 11, 7, 5],
      [-3, -25, 8, 9, 9, 6],
      [9, -34, 8, 12, 11.9, 6],
      [21, -25, 7, 12, 9, 5],
      [33, -36, 9, 11, 14, 5],
      [-4, -48, 9, 8, 14, 4],
      [-24, -48, 9, 9, 13, 5],
      [22, -49, 8, 6, 18],
      [35, -11, 10, 13, 10, 4],
      [42, 10, 11, 11, 13, 5],
      [53, -8, 8, 12, 17, 4],
      [73, 2, 16, 16, 17],
      [72, 1, 9, 9, 5.8, 4],
      [81, 14, 7, 8, 17],
      [64, 17, 10, 9, 19],
      [-35, 37, 25, 21, 6],
      [-15, 31, 16, 13, 4.9],
      [7, 27, 15, 15, 7],
      [21, 36, 12, 14, 9],
      [-3, 50, 14, 13, 10],
      [-28, 62, 19, 16, 13],
    ],
    points: [
      ["North gullies", 9, 10, -34],
      ["Granite maze", 33, 12, -36],
      ["Cape shoulder", 35, 8, -11],
      ["Laem Thian Pinnacle", 72, 4, 1],
      ["Sheltered bay", -3, 8, 50],
    ],
  },
];
