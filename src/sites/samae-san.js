// Local coordinates and camera positions are illustrative. See docs/samae-san.md.
const sea = "Gulf of Thailand";
const region = "Samae San";
export const samaeSanSites = [
  {
    index: 43,
    name: "Koh Rong Nang",
    sea,
    region,
    habitat: 30,
    description:
      "Follow the sponge-covered northern rocks to the southern wall. Two isolated nudibranch outcrops rise from the sand beyond the reef.",
    radius: 76,
    maxDepth: 25,
    spawn: [4, 6.8, -14],
    heading: 315,
    pitch: -0.24,
    fog: 0.057,
    reefs: [
      [-21, -2, 34, 49, 12, 5],
      [-24, -8, 22, 32, 3, 5],
      [-27, -8, 14, 22, -5, 5],
      [-23, -32, 16, 14, 6, 5],
      [-16, -25, 17, 19, 6.8, 5],
      [-7, -23, 12, 15, 9, 4],
      [-7, -9, 12, 16, 8, 4],
      [-7, 5, 13, 13, 8.4, 5],
      [-9, 17, 13, 11, 9, 5],
      [-13, 26, 15, 12, 9.8, 6],
      [-24, 32, 18, 11, 11, 6],
      [-37, 30, 13, 11, 9, 5],
      [-42, 20, 12, 16, 7.5],
      [-43, 2, 12, 18, 6],
      [-42, -19, 10, 16, 8],
      [21, 3, 7, 7, 17.6, 4],
      [31, 14, 7, 7, 21.1, 4],
      // A turning lip along the short southern wall. The gap to the
      // offshore Nudirocks stays sandy. The eastern flank has room for fans.
      [-15, 35, 11.8, 5.4, 11.8, 7],
      [-5.7, 32.5, 6.6, 4.7, 12.9, 6],
      [-5, 29, 8, 10, 16, 4],
      [3, -31, 10, 9, 16],
      [9, -13, 9, 10, 15],
      [-3, -39, 9, 7, 14],
    ],
    points: [
      ["Northern fans", -4, 5.6, -25],
      ["Nudirock 1", 17, 14, 4],
      ["Nudirock 2", 27, 18, 15],
      ["Southern wall", 1, 12.6, 27],
      ["Anemone shallows", -6, 5.2, -10],
    ],
  },
  {
    index: 44,
    name: "Twin Ships · T94 & T95",
    sea,
    region,
    habitat: 11,
    description:
      "Two former patrol boats stand upright across a sandy channel. Look through the open wheelhouses and follow the stern rails to the numbered bows.",
    radius: 68,
    maxDepth: 22,
    // Approximately 20 m below each keel, deepening slightly across
    // open sand. The conflicting much deeper reports remain unmodeled.
    bedDepth(x, z) {
      const offKeel = Math.hypot(
        Math.abs(x) - 15,
        Math.max(0, Math.abs(z) - 17),
      );
      return 20.2 + 1.55 * (1 - Math.exp(-(offKeel ** 2) / 172));
    },
    spawn: [-10, 12.8, 8],
    heading: 320,
    pitch: -0.27,
    fog: 0.069,
    // Low relief only around the perimeter leaves the sandy channel clear.
    reefs: [
      [-39, 20, 9, 12, 18.3],
      [-34, -20, 12, 10, 18.8],
      [31, 24, 8, 11, 18],
      [39, -12, 10, 13, 18.4],
      [0, 36, 16, 8, 18.6],
      [0, -35, 13, 11, 18.4],
    ],
    points: [
      ["T94 bow", -11, 15, -13],
      ["T94 wheelhouse", -11, 15.3, 1],
      ["Stern crossing", 0, 16, 15],
      ["T95 wheelhouse", 11, 15.3, 1],
      ["T95 mast", 12, 10.8, -5],
    ],
  },
];
export const samaeSanConditions = {
  43: [15, 0.19, 155, 0x489da9, 79, 62],
  44: [12, 0.34, 185, 0x469aa3, 72, 79],
};
export const samaeSanViews = {
  43: ["Nudirock garden", 18, 14.1, 6.5, 0.7, -0.39],
  44: ["T94 windows", -10.5, 15.4, 1, -Math.PI / 2, -0.04],
};
export const samaeSanRoutes = {
  43: {
    order: [1, 2, 3, 4, 0],
    note: "Visit both Nudirocks across the sand, then trace the wall back to the shallow fans.",
    sources: [
      "https://nolimitdive.com/ultimate-guide-to-koh-rong-nang-dive-site-pattaya/",
      "https://www.pattaya-scuba-adventures.com/scuba-diving-pattaya-thailand/pattaya-dive-sites-thailand/koh-rong-nang/",
    ],
    basis:
      "Published reef features and rock depth bands. Bearing, span and stop order are illustrative.",
  },
  44: {
    order: [0, 1, 2, 3, 4],
    note: "Pass T94’s bridge and cross the sand off its stern to the T95 wheelhouse and mast.",
    sources: [
      "https://www.blueculturediving.com/post/t14-t15-new-wrecks-in-samaesan",
      "https://www.freedomdive.com/th/tip/wreck-t94-t95",
      "https://www.divecentrepattaya.com/go-diving-pattaya-thailand/dive-sites/wreck-diving-dive-sites/",
      "https://seafari.co.th/wreck-diving-pattaya/",
      "https://nolimitdive.com/t94-and-t95-shipwrecks-dive-samae-san/",
    ],
    basis:
      "Published length, beam and approximate separation. Hull headings and route are illustrative. Reports differ on bottom depth.",
  },
};
export const samaeSanEntries = {
  43: {
    point: null,
    line: false,
    basis: "inferred",
    note: "The boat drops you off the northern rocks.",
    sources: samaeSanRoutes[43].sources,
  },
  44: {
    point: 1,
    line: true,
    basis: "reported",
    note: "Two lines serve the wrecks. The game places one beside each wheelhouse on the channel side.",
    sources: samaeSanRoutes[44].sources,
  },
};
export function rongNang(ctx, floor, graniteGarden) {
  graniteGarden(
    ctx,
    [
      [21, -16.6, 3, 2.75, 1.65, 2.35, -0.12, 0.4],
      [31, -20.5, 14, 2.65, 1.55, 2.5, 0.15, 0.72],
      [22.5, -17.2, 5, 1.4, 1.2, 1.4],
      [29.5, -21, 12, 1.55, 1.05, 1.4],
      ...[
        [-9, -26, 2.5],
        [-6, -30, 2.2],
        [-5, -21, 2.1],
        [-1, -27, 1.9],
        [1.3, -14, 2.1],
        [3, -8.2, 2.2],
        [3.2, -3.3, 1.8],
        [3.4, 2.4, 1.65],
        [2.7, 8.6, 2.45],
        [-16, 37, 2.15],
        [-12, 36.2, 2.35],
        [-7, 35.3, 1.9],
        [-4, 24, 2.1],
        [-7, 28, 2.5],
        [-7, 30, 2],
      ].map(([x, z, r]) => [
        x,
        floor(x, z) - 0.4,
        z,
        r,
        1.8,
        r * 0.85,
        0.13,
        ctx.random() * 2,
      ]),
    ],
    12,
  );
}

export { twinShips } from "./wrecks/twin-ships.js";
