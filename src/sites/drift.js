// Game coordinates in metres. Separate banks, points of interest and
// anchors are reconstructed from the notes in docs/drift.md.
const maldives = {
  country: "Maldives",
  region: "Central Atolls",
  sea: "Indian Ocean",
  drift: true,
  utcOffset: 5,
};
const indonesia = {
  country: "Indonesia",
  region: "North Komodo",
  sea: "Flores Sea",
  drift: true,
  utcOffset: 8,
};
export const driftSites = [
  {
    index: 48,
    ...maldives,
    name: "Miyaru Kandu",
    description:
      "Descend beside the north corner cave. Watch reef sharks patrol the lip, then follow the sandy channel west to the coral garden.",
    radius: 112,
    maxDepth: 40,
    spawn: [59, 13, 6],
    heading: 265,
    pitch: -0.21,
    fog: 0.034,
    habitat: 0,
    // A narrow slice of the northern pass. The south bank represents
    // the tip of the dividing reef. The seaward channel lip slopes away.
    bedDepth(x, z) {
      // Sand at 25 m within the channel, then a 30–35 m sill. The last
      // drop represents the edge of the ocean, truncated by the dive area.
      const sill = 0.5 + 0.5 * Math.tanh((x - 16) / 15);
      const outside = 0.5 + 0.5 * Math.tanh((x - 52) / 4);
      return 25 + 9.5 * sill + 5 * outside + 0.37 * Math.cos(z / 5 + x / 13);
    },
    reefs: [
      [-22, -46, 91, 32, 4.8, 7],
      [13, -37, 33, 27, 8, 6],
      [26, -27, 25, 15, 13, 5],
      [29, -14, 13, 8, 21, 5],
      [42, -25, 12, 9, 17],
      [28, -5, 10, 8, 25],
      [8, -14, 12, 9, 14],
      [-5, -12, 8, 7, 18],
      [-26, -19, 16, 11, 12],
      [-47, -13, 12, 9, 11],
      [-51, -23, 16, 13, 7],
      [-67, -14, 12, 10, 13],
      [-25, 48, 83, 31, 6, 6],
      [10, 32, 30, 18, 15],
      [29, 29, 14, 11, 17],
      [16, 16, 9, 8, 19],
      [42, 32, 11, 9, 25],
      [-28, 19, 10, 12, 14],
      [-17, 2, 5, 4, 19],
      [-53, 8, 9, 6, 16],
      // Broken low hard bottom in the lagoon, clear of the sandy centre.
      [-67, 4, 7, 6, 21, 4],
      [-76, 7, 8, 5, 20],
      [-62, -4, 8, 4, 18],
    ],
    hookPoints: [
      [35, 28.77, -5],
      [-26, 14.5, -13],
    ],
    points: [
      ["North cave lookout", 47, 26, -5],
      ["Shark lip", 29, 21, -3],
      ["North wall", 7, 14, 1],
      ["Soft coral ledges", -26, 11, -8],
      ["Lagoon garden", -60, 12, -3],
    ],
  },
  {
    index: 49,
    ...maldives,
    name: "Kandooma Thila",
    description:
      "Follow the outgoing tide from Jack Corner along the north of the teardrop reef. Cross the staghorn crown to the eastern cleaning blocks.",
    radius: 112,
    maxDepth: 40,
    spawn: [-66, 12, -6],
    heading: 92,
    pitch: -0.2,
    fog: 0.036,
    habitat: 25,
    reefs: [
      [8, 0, 57, 31, 17, 4],
      [-31, 0, 27, 16, 19, 3.6],
      [-45, -1, 13, 10, 21, 4],
      [-21, 1, 23, 17, 15, 4],
      [-12, 4, 12, 10, 13.9],
      [10, 2, 19, 17, 13, 4],
      [16, -9, 16, 11, 14],
      [30, 3, 18, 20, 15, 4],
      [32, 15, 11, 13, 18],
      [40, -12, 12, 9, 19],
      [47, -23, 8, 7, 27],
      [56, -16, 8, 7, 26],
      [54, 6, 12, 12, 22],
      [-12, -18, 10, 8, 22],
      [1, -21, 8, 7, 21],
      [9, 25, 13, 9, 22],
      [-12, 21, 11, 9, 23],
      [-29, -13, 10, 9, 24],
      [-48, 9, 8, 8, 27],
      // ISRA Biyaadhoo Kandu describes submerged NW outcrops at 25–30 m.
      [-51, -16, 7.8, 5.2, 28, 5],
      [-42, -22, 6.3, 7, 26, 4],
      [-31, -26, 5.9, 4.9, 27, 4],
    ],
    hookPoints: [
      [-45, 20.71, -3],
      [42, 19.24, -14],
    ],
    points: [
      ["Jack Corner", -46, 17, -6],
      ["Northern ledge", -22, 16, -18],
      ["Staghorn crown", 8, 10, -5],
      ["Table coral field", 27, 12, -9],
      ["Cleaning blocks", 50, 20, -20],
    ],
  },
  {
    index: 50,
    ...indonesia,
    name: "The Cauldron",
    description:
      "Pass the glassfish bommie and cross the rubble lip into a fan-lined bowl. Ride the Shotgun passage east to the hard corals of China Shop.",
    radius: 120,
    maxDepth: 31,
    spawn: [-76, 6, 4],
    heading: 88,
    pitch: -0.17,
    fog: 0.04,
    habitat: 28,
    // The western sand run rises to a rubble sill before the roughly
    // 40 m bowl. Keep a broad, nearly flat bed inside the wall ring.
    bedDepth(x, z) {
      const west = 0.5 - 0.5 * Math.tanh((x + 37) / 6);
      const radius = Math.hypot(x - 4, z * 1.04);
      const basin = 0.5 - 0.5 * Math.tanh((radius - 18.8) / 3.7);
      const chute = Math.exp(-(((x - 39) / 15) ** 2 + (z / 12) ** 2));
      return (
        15.2 + 7.2 * west + 14.6 * basin - 5.5 * chute + 0.32 * Math.sin(z / 4)
      );
    },
    reefs: [
      [-64, -28, 46, 25, 4, 3],
      [-59, 29, 47, 24, 3.4, 4],
      [-54, 5, 8, 7, 9],
      [-39, -6, 12, 9, 10],
      [-36, 15, 10, 12, 7],
      [-24, 25, 19, 13, 6],
      [-21, -20, 18, 12, 7],
      [-8, -26, 13, 12, 9, 5],
      [10, -28, 23, 11, 7, 5],
      [3, 28, 19, 11, 6, 5],
      [32, -24, 22, 20, 3, 4],
      [32, 22, 22, 17, 3, 4],
      [23, -11, 6, 8, 8, 5],
      [23, 11, 6, 8, 7, 5],
      [34, 10, 13, 6, 5.8, 4],
      [43, -12, 12, 8, 4.8, 4],
      [48, 15, 13, 9, 6],
      [66, -19, 23, 16, 4.6, 3],
      [74, 12, 20, 18, 6, 3],
      [79, -7, 8, 9, 8],
      [87, -21, 14, 16, 4.7],
    ],
    hookPoints: [
      [-54, 9.57, 5],
      [21, 15.6, -4],
    ],
    points: [
      ["Glassfish bommie", -54, 6, 4],
      ["Western lip", -22, 11, 3],
      ["The bowl", 6, 19, -6],
      ["Shotgun", 37, 6, 0],
      ["China Shop", 70, 4.5, 7],
    ],
  },
  {
    index: 51,
    ...indonesia,
    name: "Castle Rock",
    description:
      "Meet the current split at the western shoulder. Sweep around the submerged volcanic towers into calmer water behind the crown.",
    radius: 92,
    maxDepth: 42,
    spawn: [-36, 12, -3],
    heading: 87,
    pitch: -0.21,
    fog: 0.031,
    habitat: 2,
    reefs: [
      [3, 1, 48, 37, 22, 4],
      [-18, 1, 24, 20, 16],
      [-34, 0, 15, 15, 23, 6],
      // The 12 m plateau runs below the crown and above a depression
      // between the spires. The split is on the upstream 23 m ledge.
      [-8, 4, 17, 10, 12, 6],
      [3, -6, 10, 11, 15, 4],
      [-8, -4, 15, 15, 8, 3.4],
      [4, 6, 15, 13, 6.5, 3.9],
      [14, -3, 13, 11, 5, 4.2],
      [22, 13, 10, 12, 10, 4],
      [23, -12, 13, 9, 13],
      [7, -17, 12, 9, 14],
      [-13, -20, 12, 10, 16],
      [-15, 16, 14, 12, 15],
      [0, 23, 10, 9, 16],
      [33, 5, 14, 19, 15],
      [38, -13, 9, 10, 19],
      [-27, 22, 11, 8, 24],
      [12, 32, 12, 8, 29],
      [-38, -21, 8, 10, 27],
      [-48, 7, 9, 7, 29],
    ],
    hookPoints: [
      [-37, 22.83, 0],
      [-13, 15.65, -20],
    ],
    points: [
      ["Current split", -37, 18, -4],
      ["Shark shoulder", -22, 15, -19],
      ["Volcanic towers", -6, 7, -10],
      ["Shallow crown", 14, 3, -3],
      ["Batfish lee", 34, 10, 5],
    ],
  },
  {
    index: 52,
    ...maldives,
    name: "Hammerhead Point",
    description:
      "Descend into the blue off Rasdhoo at dawn. Showcase recreates a historical school of scalloped hammerheads. Sightings today are rare. Return over the rim of Madivaru to the sand patch.",
    radius: 115,
    maxDepth: 64,
    spawn: [44, 16, -12],
    heading: 148,
    pitch: -0.46,
    fog: 0.029,
    habitat: 25,
    // Open water to the east. The game truncates the ocean slope and
    // compresses the swim back to the neighbouring Madivaru horseshoe.
    bedDepth(x, z) {
      return 44.5 + 18 * Math.tanh((x - 15) / 11) + 0.53 * Math.sin(z / 10);
    },
    reefs: [
      [-61, -26, 37, 71, 3.7, 6],
      [-34, -30, 13, 31, 6.3, 4],
      [-33, -9, 10, 12, 8.2],
      [-29, -19, 11, 15, 10],
      [-19, -35, 14, 15, 13],
      [-16, -27, 11, 10, 16],
      [-4, -29, 13, 15, 18],
      [5, -19, 16, 18, 16, 4],
      [9, -9, 13, 14, 18],
      [17, -14, 8, 10, 21],
      [10, 4, 12, 17, 17, 4],
      [14, 13, 10, 12, 15.6],
      [20, 9, 9, 11, 21, 4],
      [6, 24, 13, 16, 19],
      [4, 37, 10, 14, 22],
      [-29, 12, 10, 9, 13],
      [-44, 31, 20, 22, 8],
      [-27, 36, 9, 17, 16],
    ],
    hookPoints: [
      [20, 21.56, 9],
      [5, 15.62, -19],
    ],
    points: [
      ["Dawn descent", 42, 21, -5],
      ["Blue water", 39, 27, 10],
      ["Outer promontory", 24, 18, 11],
      ["Horseshoe rim", 7, 13, -16],
      ["Sand patch", -12, 18, 3],
    ],
  },
];

export const driftConditions = {
  52: [20, 0.31, 270, 0x135fa9, 68, 24],
  48: [23, 0.6, 270, 0x157bd8, 96, 32],
  49: [22, 0.52, 90, 0x0eaff0, 99, 28],
  50: [19, 0.74, 90, 0x14b5c5, 93, 47],
  51: [25, 0.55, 90, 0x106ac5, 95, 29],
};
export const driftViews = {
  52: ["Hammerhead lookout", 42, 27.5, 0, 1.57, 0.08],
  48: ["Shark patrol", 37, 19, 4, -1.7, -0.08],
  49: ["Jack shoal", -55, 16, -9, 1.86, -0.16],
  50: ["Bowl rim", -10, 11, 0, 1.6, -0.41],
  51: ["Western school", -39, 14, -10, 1.84, -0.13],
};
export const driftRoutes = {
  52: {
    order: [0, 1, 2, 3, 4],
    note: "Look east into blue water at dawn. Drift back to the reef edge and cross the rim to the sand.",
    basis:
      "Showcase depicts a historical hammerhead aggregation. The route combines the offshore descent and the nearby Madivaru reef in a smaller area.",
    sources: [
      "https://sharkrayareas.org/wp-content/uploads/isra-factsheets/07WestIndianOcean/Eastern-Rasdhoo-Atoll-07WestIndianOcean.pdf#page=7",
      "https://kuramathidiveclub.com/dive-sites/",
      "https://protectedareas.environment.gov.mv/en/protected-areas/aa-rasdhoo-madivaru-area",
      "https://www.bigbluediversmaldives.com/dive-sites.html",
      "https://familydiversmaldives.com/dive-sites",
      "https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/scalloped-hammerhead/",
    ],
  },
  48: {
    order: [0, 1, 2, 3, 4],
    note: "Look down toward the north corner cave, then pass the shark lip and follow the north wall toward the lagoon.",
    basis:
      "The guides identify a shark-watching corner and a deep north wall. Only the first section of this passage is reconstructed.",
    sources: [
      "https://www.padi.com/dive-site/maldives/miyaru-kandu-2/",
      "https://www.padi.com/dive-site/maldives/miyaru-kandu/",
      "https://protectedareas.environment.gov.mv/en/protected-areas/miyaru-kandu",
      "https://www.meridis.de/en/diving-gb/cocogiri/dive-spots_dhonveli-gb",
      "https://masterliveaboards.com/the-best-dive-sites-in-the-maldives/",
      "https://www.diveplanit.com/dive-site/miyaru-kandu/",
    ],
  },
  49: {
    order: [0, 1, 2, 3, 4],
    note: "Start west of Jack Corner and ride the outgoing tide over the crown to the northeast cleaning station.",
    basis:
      "The pinnacle outline follows the DivePoint map. The five stops sample one possible tide direction.",
    sources: [
      "https://divepoint-maldives.com/wp-content/uploads/2024/01/All-dive-sites-Rannalhi-compressed.pdf#page=36",
      "https://www.ocusdiver.com/en/dive-sites/kandooma-thila",
      "https://www.dive-sites.com/dive-sites/kandooma-thila/",
      "https://sharkrayareas.org/portfolio-item/biyaadhoo-kandu-isra/",
    ],
  },
  50: {
    order: [0, 1, 2, 3, 4],
    note: "Pass the western bommie, cross the rubble lip and rise from the fan-lined bowl through Shotgun to China Shop.",
    basis:
      "The basin, narrowing reef and garden follow published descriptions. The game shortens the channel and models eastbound flow.",
    sources: [
      "https://www.komododivecenter.com/diving/dive-sites/",
      "https://dragondivekomodo.com/the-cauldron-shotgun-dive-site-in-komodo/",
      "https://www.padi.com/dive-site/indonesia/cauldron/",
      "https://diveconcepts.com/cauldron-komodo",
      "https://www.lagaligoliveaboard.com/diving/komodo/dive-site/the-cauldron/",
    ],
  },
  51: {
    order: [0, 1, 2, 3, 4],
    note: "Meet the split on the west side and drift past the northern towers to the protected rear.",
    basis:
      "The submerged summit and lee follow operator reports. The split moves with the tide and is fixed to one face here.",
    sources: [
      "https://travel.padi.com/dive-site/indonesia/castle-rock/",
      "https://www.lagaligoliveaboard.com/diving/komodo/dive-site/castle-rock/",
      "https://www.komodonationalpark.org/dive_sites.htm",
      "https://www.komododivecenter.com/diving/dive-sites/",
    ],
  },
};
export const driftEntries = {
  48: {
    point: null,
    line: false,
    basis: "inferred",
    note: "Open water east of the northern lip.",
    sources: driftRoutes[48].sources,
  },
  49: {
    point: null,
    line: false,
    basis: "inferred",
    note: "The boat drops you west of the pinnacle.",
    sources: driftRoutes[49].sources,
  },
  50: {
    point: null,
    line: false,
    basis: "inferred",
    note: "The drop is over sand at the western approach.",
    sources: driftRoutes[50].sources,
  },
  51: {
    point: null,
    line: false,
    basis: "inferred",
    note: "The approach begins in blue water west of the summit.",
    sources: driftRoutes[51].sources,
  },
  52: {
    point: null,
    line: false,
    basis: "inferred",
    note: "The boat drops you in blue water off Madivaru before the reef comes into view.",
    sources: driftRoutes[52].sources,
  },
};
