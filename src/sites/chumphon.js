import * as THREE from "three";

// East, south, horizontal radii, summit depth, slope exponent. Local
// geometry follows site descriptions, not geographical survey points.
const region = "Chumphon";
const sea = "Gulf of Thailand";
export const chumphonSites = [
  // https://www.sea-ex.com/thailand/diving/dive-locations-chumphon.htm
  // https://www.freedomdive.com/th/dive_location/ranped-rankai
  {
    index: 41,
    name: "Ran Ped",
    region,
    sea,
    habitat: 13,
    description:
      "Follow the hard coral terraces around the limestone islet. Below the eastern lip, a shaded recess opens beside a wall of spreading sea fans.",
    radius: 109,
    maxDepth: 22,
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
    ],
    points: [
      ["Coral terraces", -5, 6.4, 25],
      ["Limestone recess", 17, 13.5, 12],
      ["Fan wall", 24, 12.4, 13.3],
      ["Sand fingers", 8, 10.5, 38],
      ["Western garden", -32, 6.1, 25],
    ],
  },
  // https://www.asiadivesite.com/thailand-dive-sites/chumphon/ran-gai-ran-bped.php
  // https://www.freedomdive.com/en/dive_location/ranped-rankai
  {
    index: 42,
    name: "Ran Gai",
    region,
    sea,
    habitat: 12,
    description:
      "A split pinnacle stands offshore from the island. Look for the heart-shaped opening between the two shoulders, then return over the anemone beds.",
    radius: 116,
    maxDepth: 24,
    spawn: [0, 10.8, 20],
    heading: 0,
    pitch: -0.16,
    fog: 0.063,
    reefs: [
      // A water gap separates the island wall from the offshore peak.
      [-56, -15, 33, 56, 10.8, 6],
      [-54, -18, 23, 39, -17, 7],
      [-45, -41, 15, 17, -9, 6],
      [-48, 11, 16, 15, -4, 6],
      [-33, -9, 11, 22, 4.4, 6],
      [-36, 16, 12, 16, 7.4, 6],
      [-29, 27, 10, 13, 9.8, 5],
      [-22, 35, 9, 8, 11.3],
      [-38, 44, 10, 8, 15],
      [-17, 44, 7, 7, 14],
      [-27, -32, 9, 15, 12],
      [-20, -45, 8, 10, 14],
      // Keep the north–south passage open down its middle. Each side
      // supports a high shoulder above a much broader lower bench.
      [0, 0, 33, 38, 18.8, 6],
      [-13, -4, 10, 20, 6.3, 5],
      [12, 1, 9, 18, 7.3, 5],
      [-10, 9, 7, 12, 8.4, 6],
      [16, 13, 8, 12, 9.3, 5],
      [15, -11, 8, 12, 9, 6],
      [-11, -22, 8, 12, 11.4, 6],
      [3, -29, 11, 8, 14, 4],
      [22, -25, 10, 12, 15],
      [27, -9, 9, 12, 13.3],
      [27, 9, 12, 13, 13.8],
      [21, 26, 8, 11, 14],
      [10, 31, 8, 10, 12.7],
      [0, 27, 10, 8, 13.8, 5],
      [-13, 23, 10, 9, 11.3, 6],
      [-21, 10, 7, 8, 13.5],
      [41, -4, 5, 9, 17],
      [48, -14, 7, 6, 18],
      [-4, -45, 8, 7, 18],
    ],
    points: [
      ["South sill", 0, 12.7, 10],
      ["Heart of the Sea", 0, 13, 1],
      ["Northern window", 0, 12.6, -10],
      ["Eastern fans", 23, 10.6, -13],
      ["Anemone ridge", 14, 5.5, 5],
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
    order: [1, 2, 3, 4, 0],
    note: "Visit the shaded limestone recess and sea fans, then turn back across the southern terraces.",
    basis:
      "The hard coral and fan habitats are reported. The recess position and circuit are illustrative.",
    sources: [overview, pairedGuide],
  },
  42: {
    order: [0, 1, 2, 3, 4],
    note: "Look through the heart from the south, then follow the northern opening around to the anemones.",
    basis:
      "The illuminated passage is described off Ran Gai. Its compass alignment and stop sequence are illustrative.",
    sources: [rockGuide, pairedGuide],
  },
};
export const chumphonEntries = {
  41: {
    point: null,
    line: false,
    basis: "inferred",
    note: "You enter above the outer edge of the coral terraces.",
    sources: [overview, pairedGuide],
  },
  42: {
    point: null,
    line: false,
    basis: "inferred",
    note: "The boat drops you off the southern approach to the split pinnacle.",
    sources: [rockGuide, pairedGuide],
  },
};
export const chumphonViews = {
  41: ["Sea fan gallery", 24.8, 12.3, 14.6, -0.4, -0.13],
  42: ["Heart of the Sea", 0, 13, 9.4, 0, 0],
};
export const chumphonConditions = {
  41: [9, 0.19, 155, 0x189f91, 93, 61],
  42: [10, 0.14, 230, 0x188da1, 87, 52],
};

// The narrowing at the southern lip frames a much wider, naturally lit
// chamber. Published descriptions inform the silhouette. Dimensions are illustrative.
function heartOpening(ctx) {
  const profile = new THREE.Shape();
  profile.moveTo(-9, -8);
  profile.lineTo(9, -8);
  profile.lineTo(9, 2);
  profile.bezierCurveTo(8, 6, 4, 6, 1, 5);
  profile.bezierCurveTo(-3, 6, -7, 7, -9, 3);
  profile.closePath();
  const heart = new THREE.Path();
  heart.moveTo(-0.17, 1.03);
  heart.bezierCurveTo(-2.3, 3.65, -4.5, 1.57, -3.3, -0.45);
  heart.bezierCurveTo(-2.7, -1.6, -1.04, -2.2, 0.32, -3.17);
  heart.bezierCurveTo(1.41, -1.94, 3.83, -0.82, 3.55, 0.99);
  heart.bezierCurveTo(3.35, 2.75, 1.19, 3.05, -0.17, 1.03);
  profile.holes.push(heart);
  const arch = new THREE.ExtrudeGeometry(profile, {
    depth: 10,
    steps: 26,
    curveSegments: 16,
    bevelEnabled: false,
  });
  const p = arch.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i) - 5;
    const bulge = (1 - (z / 5) ** 2) * Math.max(0, 1 - Math.abs(x) / 9);
    const seam = Math.sin(1.8 * x + 0.3 * z) * Math.cos(y * 2.1 + 0.4 * z);
    p.setXYZ(
      i,
      x * (1 + 0.37 * bulge) + 0.12 * seam,
      y * (1 + 0.35 * bulge) - 13 + 0.14 * Math.sin(x * 2.4 + z * 0.33),
      z + 0.33 * Math.cos(x * 0.67 + y * 0.68) + 0.13 * seam,
    );
  }
  arch.computeVertexNormals();
  ctx.solid.add(
    arch,
    (color, x, y, z, ny) => {
      const tone =
        0.78 + 0.18 * Math.sin(2.35 * y + x * 0.51) + 0.09 * Math.cos(z + x);
      color
        .set(ny > 0.4 ? 0xa79b76 : 0x76635a)
        .multiplyScalar(tone * (0.52 + 0.61 * Math.min(1, Math.abs(z) / 4.7)));
    },
    0.22,
    0.22,
  );
}

export function chumphonLandmarks(
  index,
  ctx,
  { boulder, fan, plateCoral, sponge },
) {
  const ped = index === 41;
  if (!ped) heartOpening(ctx);
  const blocks = ped
    ? [
        [10, -15, 6, 5.3, 8.3, 6, -0.04],
        [10, -9.4, 10, 5.1, 3.3, 6.4, 0.11],
        [17, -8.1, 7, 7.5, 2.6, 5.6, 0.07],
        [23, -15, 4, 3.5, 7.9, 6.3, -0.08],
        [19, -18, 8, 6.4, 1.82, 7],
        [17, -13, -1, 5.3, 7.5, 4],
        [24, -14, -8, 4.1, 6.3, 6.8],
        [28, -16, -16, 4.5, 5.6, 5],
      ]
    : [
        [-7, -12, 3, 3.2, 6.1, 5.2],
        [7, -13, 2, 3.2, 7.5, 5.4],
        [-8, -12, -4, 4.2, 6.2, 5.2],
        [8, -11, -4, 3.8, 5.1, 5.1],
        [-3, -7, -1, 4.1, 1.9, 4.9],
        [2, -8, 1, 4.7, 1.6, 4.8],
        [6, -17, 9, 3.1, 3.5, 4.1],
        [-6, -17, -8, 3.4, 3.3, 3.9],
      ];
  // Sample actual rock vertices so the bases follow irregular faces.
  for (const block of blocks) {
    const rock = boulder(ctx, ...block);
    if (ped && block[0] === 23) {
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
      if (p.y < -17 || (!ped && Math.abs(p.x) < 3.7 && p.y < -9)) continue;
      if (k % 6 === 0)
        fan(ctx, p, 0.67 + ctx.random() * 1.02, ctx.random() * Math.PI, 0.2);
      else if (k % 3 === 0) sponge(ctx, p, 0.42 + ctx.random() * 0.65);
      else plateCoral(ctx, p, 0.36 + ctx.random() * 0.64);
    }
  }
}
