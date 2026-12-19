import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Spotted shrimpgoby",
  scientificName: "Ctenogobiops pomastictus",
  fieldMarks: "Brown flecks on champagne",
  shape: "goby",
  proportions: [1.061, 1.051],
  body: "#ddccb4",
  accent: "#775439",
  mark: "dots",
  length: 0.06,
  count: 2,
  sites: [3, 8, 24],
  reefRange: [4, 20],
  homeRadius: 0.781,
  cruiseSpeed: 0.075,
  stroke: [0.065, 0.788],
});
