import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/checklist.md.
export default regionalFish({
  name: "Celebes wrasse",
  scientificName: "Oxycheilinus celebicus",
  fieldMarks: "Pearl fine lines on brown",
  shape: "rounded",
  proportions: [0.965, 0.958],
  body: "#775439",
  accent: "#d9d7c5",
  mark: "lines",
  length: 0.13,
  count: 1,
  sites: [1, 21, 25, 38, 39],
  reefRange: [5, 22],
  homeRadius: 2.16,
  cruiseSpeed: 0.272,
  stroke: [0.082, 0.504],
});
