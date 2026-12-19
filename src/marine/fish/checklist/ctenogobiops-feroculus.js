import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Ferocious shrimpgoby",
  scientificName: "Ctenogobiops feroculus",
  fieldMarks: "Chocolate spots on cream",
  shape: "goby",
  proportions: [1.027, 1.04],
  body: "#f2deb9",
  accent: "#51322a",
  mark: "spots",
  length: 0.06,
  count: 2,
  sites: [3, 26, 28],
  reefRange: [4, 23],
  homeRadius: 0.567,
  cruiseSpeed: 0.083,
  stroke: [0.073, 0.85],
});
