import * as THREE from "three";
import { ranGai } from "./ran-gai.js";

// East, south, horizontal radii, summit depth, slope exponent. Local
// geometry follows site descriptions, not geographical survey points.
const region = "Chumphon";
const sea = "Gulf of Thailand";
export const chumphonSites = [
  // https://www.sea-ex.com/thailand/diving/dive-locations-chumphon.htm
  // https://www.freedomdive.com/th/dive_location/ranped-rankai
  // https://repository.seafdec.or.th/bitstream/handle/20.500.12067/917/ChankongA2007.pdf?isAllowed=y&sequence=1#page=5
  // https://newweb.dmcr.go.th/detailAll/61707/nws/256
  // https://iesg.or.th/wp-content/uploads/2020/04/detail_pro_13-09-2019_030921.pdf#page=179
  // https://newweb.dmcr.go.th/detailAll/77522/nws/258
  {
    // https://thai-scuba.com/wp/project/ko-ran-ped-gallery/
    // https://www.thongteaw.com/Travel_tour_content_Chumphon/Koh_RanPed_RanKai_Islands_Tour.html
    index: 41,
    name: "Ran Ped",
    region,
    sea,
    habitat: 13,
    description:
      "Look for anemonefish in the shallow western gardens. An arch spans a V-shaped channel toward the eastern wall. Fusiliers gather off the southern terraces.",
    radius: 184,
    maxDepth: 29,
    // DMCR's 2025 net recovery reached 28 m southeast of the islet.
    // Keep the ordinary western shelf and terraces above that outer apron.
    bedDepth: (x, z) =>
      21.3 +
      7.2 *
        THREE.MathUtils.smoothstep(x, 13, 52) *
        THREE.MathUtils.smoothstep(z, 2, 39),
    // A tidal cut passes below the dry span. The reported V cross-section
    // is reconstructed, including its orientation, width and depth.
    passage(x, z, bed) {
      if (x < -45 || x > 20 || z < -15 || z > 1) return bed;
      const side = Math.abs(z + 7 + 0.48 * Math.sin(x * 0.21));
      const channel = -6.6 + 1.06 * side + 0.33 * Math.sin(0.36 * x);
      return THREE.MathUtils.lerp(
        Math.min(channel, bed),
        bed,
        THREE.MathUtils.smoothstep(side, 4.2, 7.2),
      );
    },
    spawn: [-7, 6.8, 33],
    heading: 18,
    pitch: -0.24,
    fog: 0.071,
    reefs: [
      // The broken limestone spine rises out of the water. To the south
      // it broadens into a low, stepped apron cut by narrow sand seams.
      [-11, -24, 39, 47, 12.1, 5],
      [-9, -20, 23, 30, -12, 7],
      [-16, -37, 18, 21, -16, 6],
      [3, -11, 14, 21, -5, 5],
      [-22, -13, 18, 16, -3.8, 5],
      [10, -31, 9, 15, 4.2, 6],
      [17, -18, 7, 13, 7.3, 6],
      [-17, 5, 23, 11, 4.7, 5],
      [-26, 13, 11, 14, 6, 6],
      [-9, 14, 14, 12, 6.9, 5],
      [4, 13, 9, 10, 7.5, 5],
      [-18, 23, 12, 9, 9.4, 5],
      [-4, 25, 13, 11, 9.2, 4],
      [6, 31, 7, 10, 11.5, 4],
      [-21, 37, 10, 7, 12.5],
      [-13, 44, 9, 8, 14],
      [-33, 27, 11, 10, 9.1, 5],
      [-41, 19, 8, 12, 10.8],
      [-46, 5, 11, 8, 13],
      [-38, -2, 9, 17, 8.3, 6],
      [-40, -1, 11, 20, 2.35, 7],
      [-37, 10, 10, 14, 3.2, 7],
      [-43, -16, 13, 12, 2.1, 7],
      [-42, -21, 7, 13, 12.8],
      [-31, -50, 13, 18, 10.2],
      [-13, -56, 18, 11, 9],
      [14, 22, 8, 7, 12.8],
      [21, 30, 6, 10, 15.4],
      [31, 15, 8, 12, 16],
      [32, -7, 9, 12, 14.2],
      [25, -26, 6, 13, 15],
      [17, -42, 8, 13, 11],
      [39, 29, 6, 7, 17.8],
      [-32, 50, 8, 6, 16],
      // ESI sheet 80 lists 0.024 km² of land. Carry the spine north,
      // preserving the eastern recess and the southern entry terraces.
      // These shoulders estimate the outline, not individual surveyed peaks.
      [-14, -88, 107, 83, -14, 8.5],
      [-47, -89, 46, 40, -20, 4],
      [23, -68, 32, 39, -17, 5],
      [-53, -44, 30, 26, -10, 6],
      [64, -94, 33, 34, -12, 6],
      [-23, -146, 33, 24, -11, 6],
      [17, -23, 21, 13, -7, 5],
      [-96, -72, 22, 28, -9, 5],
    ],
    points: [
      ["Anemone terrace", -5, 6.4, 25],
      ["Limestone recess", 17, 13.5, 12],
      ["Fan wall", 24, 12.4, 13.3],
      ["Sand fingers", 8, 10.5, 38],
      ["Western anemone bed", -40, 1, 4],
    ],
  },
  // https://www.asiadivesite.com/thailand-dive-sites/chumphon/ran-gai-ran-bped.php
  // https://www.freedomdive.com/en/dive_location/ranped-rankai
  // https://repository.seafdec.or.th/bitstream/handle/20.500.12067/917/ChankongA2007.pdf?isAllowed=y&sequence=1#page=5
  // https://newweb.dmcr.go.th/detailAll/61707/nws/256
  // https://www.lemon8-app.com/%40blueroyal.chumphon/7593919064574050834?region=th
  // https://iesg.or.th/wp-content/uploads/2020/04/detail_pro_13-09-2019_030921.pdf#page=179
  // https://newweb.dmcr.go.th/detailAll/77522/nws/258
  {
    index: 42,
    name: "Ran Gai",
    region,
    sea,
    habitat: 12,
    description:
      "Look up through the heart in the limestone roof. In Light Cave, follow the school through shafts of sunlight and look for a lionfish under the ledge.",
    radius: 154,
    maxDepth: 24,
    spawn: [0, 10.8, 20],
    heading: 0,
    pitch: -0.16,
    fog: 0.063,
    reefs: [
      // The cave shell overlaps this limestone flank on the west.
      [-36, -13, 28, 45, 7.4, 5],
      [-35, -9, 23, 34, -16, 5],
      [-23, -5, 14, 23, -8, 5],
      [-18, 2, 9.4, 14, -2.7, 4],
      [-38, -41, 15, 17, -9, 6],
      [-31, 20, 16, 15, -4, 6],
      [-21, 26, 11, 14, 7.4, 6],
      [-16, 34, 9, 10, 11.3],
      [-32, 43, 11, 10, 15],
      [-12, 42, 7, 7, 14],
      [-19, -34, 9, 15, 12],
      [-13, -46, 8, 10, 14],
      [0, 0, 32, 37, 22.9, 6],
      [16, 7, 6, 9, 6.8, 5],
      [16, 15, 7, 8, 9.5, 5],
      [14, -14, 7, 7, 12, 5],
      [-9, -22, 8, 10, 11.4, 6],
      [3, -29, 11, 8, 14, 4],
      [22, -25, 10, 12, 15],
      [27, -9, 9, 12, 13.3],
      [27, 9, 12, 13, 13.8],
      // A broken line of limestone blocks keeps a deep, winding gap
      // between the cave flank and the outer shoulder. See docs/chumphon.md.
      [27, -4.1, 4.3, 5.3, 9.5, 6],
      [28.8, 2.6, 4.6, 5.4, 8.4, 7],
      [27.5, 9.5, 4.5, 4.6, 10.7, 7],
      [32.2, 13.2, 3.9, 3.4, 10.1, 5],
      [29.1, 17.3, 3.3, 4.4, 12.4, 6],
      [21, 26, 8, 11, 14],
      [10, 31, 8, 10, 12.7],
      [0, 31, 10, 8, 13.8, 5],
      [-13, 23, 10, 9, 11.3, 6],
      [-21, 10, 7, 8, 13.5],
      [41, -4, 5, 9, 17],
      [48, -14, 7, 6, 18],
      [-4, -45, 8, 7, 18],
      // ESI sheet 80 gives 0.016 km². Expand west of the cave instead
      // of scaling its exits, the heart aperture or the coral canyon.
      [-78, -9, 56, 103, -14, 8.5],
      [-58, -49, 34, 31, -18, 4],
      [-81, 28, 36, 35, -20, 5],
      [-117, -27, 22, 44, -12, 5],
      [-51, 17, 25, 21, -11, 5],
      [-75, 72, 26, 22, -8, 4],
      [-86, -91, 27, 21, -9, 6],
    ],
    points: [
      ["Deep cave mouth", 0, 19.8, 13.5],
      ["Heart of the Sea", 0, 17.4, 1.4],
      ["Northern window", 2, 10.2, -14],
      ["Eastern fans", 23, 10.6, -13],
      ["Anemone ridge", 16, 5.3, 7],
    ],
  },
];

const pairedGuide =
  "https://www.freedomdive.com/en/dive_location/ranped-rankai";
const overview =
  "https://www.sea-ex.com/thailand/diving/dive-locations-chumphon.htm";
const rockGuide =
  "https://www.asiadivesite.com/thailand-dive-sites/chumphon/ran-gai-ran-bped.php";
export const chumphonRoutes = {
  41: {
    order: [0, 4, 3, 2, 1],
    note: "Start on the southern terraces and follow the shallow west side to the anemones. Return along the outer edge to the fan wall and the eastern recess.",
    basis:
      "Site accounts describe western anemones, an east–west passage and southern fusiliers. The exact positions and circuit are illustrative.",
    sources: [
      overview,
      pairedGuide,
      "https://thai-scuba.com/wp/project/ko-ran-ped-gallery/",
      "https://www.thongteaw.com/Travel_tour_content_Chumphon/Koh_RanPed_RanKai_Islands_Tour.html",
      "https://www.capeandsea.com/wp-content/uploads/2024/05/Activity-3.5MB-1.pdf#page=11",
    ],
  },
  42: {
    order: [0, 1, 2, 3, 4],
    note: "Look up from the deep chamber for the heart. Follow the eastern passage to Light Cave to see the shoal.",
    basis:
      "Thai Scuba reports a rise from about 20 m to 10 m. Operators distinguish the heart and Light Cave. Their connecting tunnel and relative bearings are inferred.",
    sources: [
      rockGuide,
      pairedGuide,
      "https://thai-scuba.com/wp/project/ko-ran-kai-gallery/",
      "https://chillpainai.com/products/4382",
      "https://phuengluangchumphon.com/ontour/",
    ],
  },
};
export const chumphonEntries = {
  41: {
    point: null,
    line: false,
    basis: "inferred",
    note: "You enter above the outer edge of the anemone beds.",
    sources: [
      overview,
      pairedGuide,
      "https://thai-scuba.com/wp/project/ko-ran-ped-gallery/",
      "https://www.thongteaw.com/Travel_tour_content_Chumphon/Koh_RanPed_RanKai_Islands_Tour.html",
      "https://www.capeandsea.com/wp-content/uploads/2024/05/Activity-3.5MB-1.pdf#page=11",
    ],
  },
  42: {
    point: null,
    line: false,
    basis: "inferred",
    note: "The boat sits outside the deeper approach to the island cave.",
    sources: [
      rockGuide,
      pairedGuide,
      "https://thai-scuba.com/wp/project/ko-ran-kai-gallery/",
    ],
  },
};
export const chumphonViews = {
  41: ["Western anemone garden", -40, 0.84, 1.6, -0.51, -0.52],
  42: ["Heart of the Sea", 0, 17.4, 1.4, 0, 1.36],
};
export const chumphonConditions = {
  41: [9, 0.19, 155, 0x189f91, 93, 61],
  42: [10, 0.14, 230, 0x116eac, 87, 52],
};

export function chumphonLandmarks(
  index,
  ctx,
  { boulder, fan, plateCoral, sponge },
) {
  if (index === 42) return ranGai(ctx, { fan, plateCoral, sponge });
  const blocks = [
    [10, -15, 6, 5.3, 8.3, 6, -0.04],
    [10, -9.4, 10, 5.1, 3.3, 6.4, 0.11],
    [17, -8.1, 7, 7.5, 2.6, 5.6, 0.07],
    [23, -15, 4, 3.5, 7.9, 6.3, -0.08],
    [19, -18, 8, 6.4, 1.82, 7],
    [17, -13, -1, 5.3, 7.5, 4],
    [24, -14, -8, 4.1, 6.3, 6.8],
    [28, -16, -16, 4.5, 5.6, 5],
  ];
  // Overlapping limestone roofs connect the higher north and south banks.
  // Their minima sit above the swimmer's head even at the waterline.
  for (const [x, y, rx] of [
    [-26, 5.6, 6.5],
    [-18, 7.4, 6.9],
    [-9, 9.7, 7.6],
    [0, 8, 7.1],
    [7, 5.8, 5.2],
  ]) {
    boulder(ctx, x, y, -7, rx, y - 2.55, 8.7, 0.03, 0.035);
  }
  // Sample actual rock vertices so the bases follow irregular faces.
  for (const block of blocks) {
    const rock = boulder(ctx, ...block);
    if (block[0] === 23) {
      const point = new THREE.Vector3();
      for (let i = 0; i < rock.count; i += 2) {
        point.fromBufferAttribute(rock, i);
        if (point.z > 8.6 && point.y < -10 && point.y > -16)
          fan(ctx, point, 0.88 + ctx.random() * 0.86, 0.35, 0.3);
      }
    }
    for (let k = 0; k < 17; k++) {
      const p = new THREE.Vector3().fromBufferAttribute(
        rock,
        Math.floor(ctx.random() * rock.count),
      );
      if (p.y < -17) continue;
      if (k % 6 === 0)
        fan(ctx, p, 0.67 + ctx.random() * 1.02, ctx.random() * Math.PI, 0.2);
      else if (k % 3 === 0) sponge(ctx, p, 0.42 + ctx.random() * 0.65);
      else plateCoral(ctx, p, 0.36 + ctx.random() * 0.64);
    }
  }
}
