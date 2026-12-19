import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/checklist.md.
export default regionalFish({
  name: "Ambanoro shrimpgoby",
  scientificName: "Vanderhorstia ambanoro",
  fieldMarks: "Umber spots on beige",
  shape: "goby",
  proportions: [1.016, 0.991],
  body: "#cdb790",
  accent: "#5c4535",
  mark: "spots",
  length: 0.08,
  count: 2,
  sites: [8, 24, 25],
  reefRange: [6, 22],
  homeRadius: 0.806,
  cruiseSpeed: 0.077,
  stroke: [0.065, 0.847],
});
