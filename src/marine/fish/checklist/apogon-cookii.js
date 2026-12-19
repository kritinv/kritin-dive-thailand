import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/checklist.md.
export default regionalFish({
  name: "Cook’s cardinalfish",
  scientificName: "Apogon cookii",
  fieldMarks: "Umber stripes on taupe",
  shape: "cardinal",
  proportions: [0.987, 1.023],
  body: "#a5947a",
  accent: "#5c4535",
  mark: "stripes4",
  length: 0.1,
  count: 4,
  sites: [8, 25, 29],
  reefRange: [5, 19],
  homeRadius: 1.676,
  cruiseSpeed: 0.167,
  stroke: [0.074, 0.682],
});
