// Local metres east, south and below the surface. Published features and
// depth bands inform the models. The transects and camera poses are inferred.
const region = "Baja California Sur";
const sea = "Gulf of California";

export const bajaSites = [
  {
    index: 45,
    name: "Los Islotes",
    region,
    sea,
    description:
      "Watch sea lions from the sheltered south side of Los Islotes, then follow the orange cup corals through the eastern rock.",
    radius: 101,
    maxDepth: 24,
    spawn: [10, 4.8, 23],
    heading: 0,
    pitch: -0.04,
    fog: 0.057,
    // The red islets and arch are solid geometry in baja-landmarks.js.
    // Keep a deeper, continuous floor between the two feet of the arch.
    reefs: [
      [-7, 11, 92, 41, 15.6, 5],
      [-41, 0, 48, 17, 9.4, 5],
      [-54, -1, 32, 14, 6.1, 5],
      [-14, 1, 22, 15, 7, 4],
      [-27, 11, 10, 10, 9.8, 4],
      [32, 0, 35, 22, 11.8, 5],
      [14, 1, 11, 14, 7.8, 5],
      [42, 0, 17, 14, 7.3, 5],
      [53, -2, 13, 11, 9.3, 5],
      [61, -1, 11, 9, 14.5, 4],
      [-37, -17, 12, 9, 13.8],
      [-51, -13, 7, 12, 15.2],
      [-62, 12, 16, 11, 11.7],
    ],
    points: [
      ["Colony ledges", 14, 5.5, 16],
      ["South entrance", 28, 6, 11],
      ["Orange cup arch", 28, 6, 0],
      ["North wall", 28, 7, -14],
      ["East point", 60, 10, -12],
    ],
  },
  {
    index: 46,
    name: "El Bajo",
    region,
    sea,
    description:
      "Descend onto the flat top of the Marisla seamount off La Paz. Look for morays in the cleft and scan the blue beyond the three peaks.",
    radius: 155,
    // Limit the playable drop. The real seamount continues far below it.
    maxDepth: 54,
    spawn: [11, 12, 24],
    heading: 330,
    pitch: -0.2,
    fog: 0.042,
    reefs: [
      [-1, 0, 38, 152, 36, 3],
      [0, -112, 28, 38, 25.5, 3.3],
      [-7, -83, 19, 28, 32, 3],
      [6, -47, 18, 19, 29.4, 3],
      [0, 0, 23, 36, 16.2, 5.6],
      [-13, -13, 14, 24, 23.6, 3],
      [10, 17, 14, 21, 24, 4],
      [-5, 42, 14, 24, 28, 3],
      [-6, 71, 19, 26, 32.8, 3],
      [0, 110, 27, 40, 21.4, 3.6],
      [10, 126, 14, 21, 28.5],
    ],
    points: [
      ["Central plateau", 0, 13, 0],
      ["Moray cleft", -3, 14.4, -18],
      ["North peak", 0, 22, -112],
      ["Eastern drop", 18, 18, 4],
      ["South peak", 0, 18, 110],
    ],
  },
  {
    index: 47,
    name: "El Cantil",
    region,
    sea,
    description:
      "Swim along the narrow canyons of Cabo Pulmo. Breaks in the rock and coral bars open onto deeper water east of the reef.",
    radius: 115,
    maxDepth: 24,
    spawn: [5, 8, 19],
    heading: 44,
    pitch: -0.02,
    fog: 0.054,
    // A segment of the much longer bar, with north and south canyon
    // sections. The extra open-water channel is a scenic extension.
    reefs: [
      [-27, 0, 39, 125, 14.6, 6],
      [-35, -49, 10, 59, 9.2, 5],
      [-32, 45, 12, 62, 8.6, 5],
      [-19, -42, 8, 51, 7.6, 5],
      [-20, 36, 8, 41, 6.6, 5],
      [-23, 77, 9, 24, 9.1, 4],
      [-4, -66, 7, 33, 7, 4],
      [-3, -27, 7, 31, 6.2, 5],
      [-4, 25, 7, 24, 6.5, 5],
      [-3, 57, 7, 26, 7.1, 5],
      [-7, 83, 8, 21, 8.7, 3],
      [3, -29, 9, 47, 12.3, 5],
      [3, 31, 9, 40, 11.5, 5],
      [1, -77, 10, 21, 13.8],
      [1, 74, 11, 21, 12.6],
    ],
    points: [
      ["Outer ledge", 6, 9, 24],
      ["South canyon", -11.5, 10, 50],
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
    note: "From the south ledges, take the arch to the north wall and turn east.",
    sources: [
      "https://cadivingnews.com/dive-spots/sea-of-cortez-enchanting-los-islotes/",
      "https://world.dan.org/alert-diver/article/la-paz/",
      "https://www.fun-azulfleet.net/areaguide/189",
    ],
    basis:
      "A published swim through the eastern rock from the sheltered south side. The tunnel dimensions, depth and island contours are illustrative.",
  },
  46: {
    order: [0, 1, 2, 3, 4],
    note: "Follow the cleft north, then return along the eastern drop to the south peak.",
    sources: [
      "https://cortezclub.com/dive-sites/",
      "https://advanceddivermagazine.com/_PDFORDER/isfg/14hsi/ADM%20ISSUE%2014.pdf#page=78",
      "https://escholarship.org/content/qt8qp5w3f7/qt8qp5w3f7.pdf#page=70",
    ],
    basis:
      "Published peak depths and central anchorage. The cleft position, connecting ridge and route between the three peaks are inferred.",
  },
  47: {
    order: [0, 1, 2, 3, 4],
    note: "Cross the south bar, follow the canyon north and return to the outer wall.",
    sources: [
      "https://biblio.uabcs.mx/tesis/tesis/te3637.pdf#page=30",
      "https://adventuresinbaja.com/2021/11/02/cabo-pulmo-dive-sites/",
    ],
    basis:
      "Published depth band and canyon descriptions for a section of the reef. The offshore passage and wildlife path are illustrative.",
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
