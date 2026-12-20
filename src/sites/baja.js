// Local metres across, along and below the surface. El Bajo's local -Z
// points northwest on the chart. Camera poses and exact contours are inferred.
const region = "Baja California Sur";
const sea = "Gulf of California";

function ramp(value, start, end) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

// UABCS TE888, study area zones I–VI. The sandy apron shoals off the
// protected southwest shore, then falls away around both exposed ends.
function colonyBed(x, z) {
  const south = ramp(z, -4, 13);
  const apron = 18 - 6 * south * (1 - ramp(x, -29, -4)) * (1 - ramp(z, 21, 44));
  const point = Math.max(ramp(x, 44, 69), ramp(-x, 63, 83));
  const offshore = Math.max(ramp(-z, 16, 37), ramp(z, 38, 69));
  return apron + (29.85 - apron) * Math.max(point, offshore);
}

export const bajaSites = [
  {
    index: 45,
    name: "Los Islotes",
    region,
    sea,
    description:
      "Watch sea lions from the sheltered south side of Los Islotes, then follow the orange cup corals through the eastern rock.",
    radius: 101,
    maxDepth: 30,
    bedDepth: colonyBed,
    spawn: [10, 4.8, 23],
    heading: 0,
    pitch: -0.04,
    fog: 0.057,
    // The red islets and arch are solid geometry in baja-landmarks.js.
    // Keep a deeper, continuous floor between the two feet of the arch.
    reefs: [
      // Zone IV wall and the shorter, shallower step off the south shore.
      [-55, 0, 24, 15, 14.8, 8],
      [-41, 0, 36, 17, 9.4, 5],
      [-54, -1, 27.5, 14, 6.1, 6],
      [-14, 1, 22, 15, 4.2, 4],
      [-27, 8, 14, 8, 4.2, 5],
      // Keep a clear ~14 m bed down the middle of the arch, with lower
      // benches of broken rock off the two mouths.
      [32, 0, 35, 22, 13.7, 5],
      [13, 2, 12, 15, 4.7, 5],
      [14, 14, 9, 10, 10.6, 3],
      [33, -12, 8, 6, 14.9, 4],
      [38, -16, 11, 9, 17.6, 4],
      [42, 0, 14, 14, 7.3, 5],
      [52, -2, 9, 10, 8.3, 7],
      [56, -1, 9, 11, 14.8, 7],
      [59, -8, 5, 4, 18.2, 4],
      [62, -9, 4, 5, 20.9, 3],
      [65, -5, 4, 3, 24.1, 3],
      [-37, -17, 12, 9, 13.8],
      [-51, -13, 7, 12, 15.2],
      [-62, 12, 13, 9, 11.7],
    ],
    points: [
      ["Colony ledges", 14, 5.5, 16],
      ["South entrance", 28, 6, 11],
      ["Orange cup arch", 28, 6, 0],
      ["North wall", 28, 7, -14],
      ["East wall", 61, 14, -11],
    ],
  },
  {
    index: 46,
    name: "El Bajo",
    region,
    sea,
    description:
      "Descend the line to the central plateau, pass between the basalt slabs and follow the ridge northwest. Watch for creolefish above the drop.",
    radius: 155,
    // Limit the playable drop. The real seamount continues far below it.
    maxDepth: 54,
    spawn: [11, 12, 24],
    heading: 330,
    pitch: -0.2,
    fog: 0.042,
    reefs: [
      // Jorgensen et al. report an upper ridge about 100 m wide. Model
      // the central section, leaving clefts between steep basalt shoulders.
      [-1, 0, 56, 235, 32, 9],
      [-31, -29, 14, 35, 27.4, 6],
      [-32, 27, 14, 17, 28.4, 5],
      [26, -44, 13, 22, 28, 6],
      [32, 47, 12, 20, 29, 5],
      [27, -101, 14, 25, 29.8, 5],
      [-26, 93, 13, 24, 28.7, 6],
      [0, -112, 28, 38, 25.5, 3.3],
      [-7, -83, 19, 28, 32, 3],
      [6, -47, 18, 19, 29.4, 3],
      [0, 0, 23, 36, 17.6, 5.6],
      [-13, -13, 14, 24, 23.6, 3],
      [10, 17, 14, 21, 24, 4],
      [-5, 42, 14, 24, 28, 3],
      [-6, 71, 19, 26, 32.8, 3],
      [0, 110, 27, 40, 21.4, 3.6],
      [10, 126, 14, 21, 28.5],
    ],
    points: [
      ["Central plateau", 0, 14, 0],
      ["Basalt cleft", -3, 15.5, -18],
      ["Northwest peak", 0, 22, -112],
      ["Northeast drop", 44, 27, -3],
      ["Southeast peak", 0, 18, 110],
    ],
  },
  {
    index: 47,
    name: "El Cantil",
    region,
    sea,
    description:
      "Cross the shallow southern bar, pass beneath its broken ledges and follow the sand into the deeper north canyon.",
    radius: 115,
    maxDepth: 24,
    spawn: [5, 8, 19],
    heading: 44,
    pitch: -0.02,
    fog: 0.054,
    // Bucea Cabo Pulmo separates a deeper northern section from the
    // southern shallows. Sand remains visible in the gullies and at the
    // foot of the wall. Only the distant water reaches the game limit.
    bedDepth(x, z) {
      const south = ramp(z, -18, 29);
      const inshore = 15.3 - south * (1 - ramp(x, -8, 5)) * 2.7;
      return inshore + (23.5 - inshore) * ramp(x, 13, 49);
    },
    reefs: [
      [-35, -49, 10, 59, 10.7, 5],
      [-32, 45, 12, 62, 8.6, 5],
      [-20, -42, 7.5, 51, 9.9, 5],
      [-20, 36, 8, 41, 6.6, 5],
      [-23, 77, 9, 24, 9.1, 4],
      [-4, -66, 7, 33, 9.6, 4],
      [-3, -27, 7, 31, 9.9, 5],
      [-8, -44, 4, 13, 11.9, 4],
      [-4, 25, 6.3, 24, 6.5, 5],
      [-7.5, 52, 3.3, 13, 9, 5],
      [-3, 57, 7, 26, 7.1, 5],
      [-7, 83, 8, 21, 8.7, 3],
      [3, -29, 9, 47, 12.3, 5],
      [3, 31, 9, 40, 11.5, 5],
      [1, -77, 10, 21, 13.8],
      [1, 74, 11, 21, 12.6],
    ],
    points: [
      ["Outer ledge", 6, 9, 24],
      ["South canyon", -11.5, 8, 50],
      ["Reef crossing", -11.5, 10, 0],
      ["North canyon", -11, 10.5, -43],
      ["Seaward wall", 7, 10, -55],
    ],
  },
];

// Conservative vessel envelopes for exposed rock. Actual diver contacts
// use the detailed mesh, including the tunnel submerged under the east islet.
export function isletFootprint(x, z, pad = 0) {
  return (
    Math.abs(z) < 10 + pad &&
    ((x > -78 - pad && x < -4 + pad) || (x > 7 - pad && x < 59 + pad))
  );
}

export const bajaConditions = {
  45: [15, 0.12, 90, 0x219aa9, 89, 48],
  46: [21, 0.31, 180, 0x176dcc, 92, 34],
  47: [16, 0.17, 350, 0x1b99b9, 94, 44],
};

export const bajaViews = {
  45: ["Sea lion cove", 10, 4.5, 23, 0, -0.04],
  46: ["Mobula pass", 19, 18, 4, Math.PI / 2, -0.055],
  47: ["Whale channel", 10, 8, 0, Math.PI / 2, 0.08],
};

export const bajaRoutes = {
  45: {
    order: [0, 1, 2, 3, 4],
    note: "Follow the south ledges through the arch, then turn east along the north wall.",
    sources: [
      "https://cadivingnews.com/dive-spots/sea-of-cortez-enchanting-los-islotes/",
      "https://world.dan.org/alert-diver/article/la-paz/",
      "https://www.fun-azulfleet.net/areaguide/189",
      "https://biblio.uabcs.mx/tesis/TE888.pdf#page=18",
    ],
    basis:
      "The southern approach, eastern arch and depth changes at the ends follow local accounts and a six-zone reef survey. The islands are compressed and the opening is estimated.",
  },
  46: {
    order: [0, 1, 2, 3, 4],
    note: "Follow the cleft northwest, then return along the northeast drop to the southeast peak.",
    sources: [
      "https://cortezclub.com/dive-sites/",
      "https://advanceddivermagazine.com/_PDFORDER/isfg/14hsi/ADM%20ISSUE%2014.pdf#page=78",
      "https://escholarship.org/content/qt8qp5w3f7/qt8qp5w3f7.pdf#page=70",
      "https://peerj.com/articles/2357/",
      "https://ezcurralab.ucr.edu/sites/default/files/2020-05/9_marisla.pdf#page=3",
      "https://tos.org/oceanography/assets/docs/34-3_villalobos.pdf#page=6",
    ],
    basis:
      "The NW–SE ridge follows diver transects. Its central plateau and two flanking peaks use dive reports. Soundings disagree on the summit depth and the exact connecting route is inferred.",
  },
  47: {
    order: [0, 1, 2, 3, 4],
    note: "Cross the south bar, follow the canyon north and return to the outer wall.",
    sources: [
      "https://biblio.uabcs.mx/tesis/tesis/te3637.pdf#page=30",
      "https://adventuresinbaja.com/2021/11/02/cabo-pulmo-dive-sites/",
      "https://www.buceacabopulmo.com/sitios-de-buceo/",
      "https://eastcapeadventurepul.wixsite.com/eastcapeadventures/el-cantil",
    ],
    basis:
      "The south bar rises higher than the north in this short reconstruction. The east slope and passing whale are illustrative.",
  },
};

export const bajaEntries = {
  45: {
    point: null,
    line: false,
    basis: "inferred",
    note: "The boat drops you over the sheltered sand south of the colony.",
    sources: bajaRoutes[45].sources,
  },
  46: {
    point: 0,
    line: true,
    basis: "reported",
    note: "The anchor line descends to the flat top of the central peak.",
    sources: bajaRoutes[46].sources,
  },
  47: {
    point: null,
    line: false,
    basis: "inferred",
    note: "The boat drops you just east of the outer reef bar.",
    sources: bajaRoutes[47].sources,
  },
};
