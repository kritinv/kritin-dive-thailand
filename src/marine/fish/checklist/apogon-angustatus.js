import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/checklist.md.
export default regionalFish({
  name: "Broadstriped cardinalfish",
  scientificName: "Apogon angustatus",
  fieldMarks: "Chestnut stripes on pearl",
  shape: "cardinal",
  proportions: [0.938, 1.084],
  body: "#d9d7c5",
  accent: "#813c2d",
  mark: "stripes5",
  length: 0.08,
  count: 5,
  sites: [0, 3, 28],
  reefRange: [4, 20],
  homeRadius: 1.54,
  cruiseSpeed: 0.169,
  stroke: [0.07, 0.641],
});
