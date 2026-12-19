import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 37. See docs/checklist.md.
export default regionalFish({
  name: "Downing’s shrimpgoby",
  scientificName: "Amblyeleotris downingi",
  fieldMarks: "Brown bars on cream",
  shape: "goby",
  proportions: [1.026, 1.015],
  body: "#f2deb9",
  accent: "#775439",
  mark: "bars6",
  length: 0.09,
  count: 2,
  sites: [8, 24, 25],
  reefRange: [4, 23],
  homeRadius: 0.647,
  cruiseSpeed: 0.085,
  stroke: [0.064, 0.85],
});
