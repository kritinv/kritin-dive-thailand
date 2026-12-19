import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/checklist.md.
export default regionalFish({
  name: "Longrakered trevally",
  scientificName: "Ulua mentalis",
  fieldMarks: "Slate back on pearl",
  shape: "jack",
  proportions: [1.044, 1.068],
  body: "#d9d7c5",
  accent: "#54647a",
  mark: "back",
  length: 0.35,
  count: 5,
  sites: [0, 2, 27],
  reefRange: [8, 29],
  homeRadius: 5.418,
  cruiseSpeed: 0.696,
  stroke: [0.099, 0.25],
});
