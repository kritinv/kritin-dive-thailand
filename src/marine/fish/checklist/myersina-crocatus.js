import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 39. See docs/checklist.md.
export default regionalFish({
  name: "Yellow shrimpgoby",
  scientificName: "Myersina crocatus",
  fieldMarks: "Cream underside on lemon",
  shape: "goby",
  proportions: [0.945, 1.064],
  body: "#efc525",
  accent: "#f2deb9",
  mark: "belly",
  length: 0.08,
  count: 2,
  sites: [26, 28, 29],
  reefRange: [6, 20],
  homeRadius: 0.729,
  cruiseSpeed: 0.091,
  stroke: [0.069, 0.789],
});
