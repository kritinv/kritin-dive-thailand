import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 39. See docs/checklist.md.
export default regionalFish({
  name: "Modest coral goby",
  scientificName: "Paragobiodon modestus",
  fieldMarks: "Cream shading on umber",
  shape: "goby",
  proportions: [0.965, 0.926],
  body: "#5c4535",
  accent: "#f2deb9",
  mark: "plain",
  length: 0.03,
  count: 2,
  sites: [0, 22, 28],
  reefRange: [3, 22],
  homeRadius: 0.443,
  cruiseSpeed: 0.058,
  stroke: [0.066, 0.795],
});
