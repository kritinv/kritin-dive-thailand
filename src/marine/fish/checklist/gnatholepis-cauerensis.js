import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Goldspot goby",
  scientificName: "Gnatholepis cauerensis",
  fieldMarks: "Amber spots on beige",
  shape: "goby",
  proportions: [0.936, 1.046],
  body: "#cdb790",
  accent: "#e59525",
  mark: "spots",
  length: 0.06,
  count: 2,
  sites: [21, 24, 26],
  reefRange: [4, 23],
  homeRadius: 0.606,
  cruiseSpeed: 0.077,
  stroke: [0.07, 0.838],
});
