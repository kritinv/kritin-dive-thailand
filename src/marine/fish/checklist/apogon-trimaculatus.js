import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/checklist.md.
export default regionalFish({
  name: "Three-spot cardinalfish",
  scientificName: "Apogon trimaculatus",
  fieldMarks: "Ink flank patch on pink",
  shape: "cardinal",
  proportions: [0.932, 0.919],
  body: "#d67a85",
  accent: "#182330",
  mark: "spot",
  length: 0.08,
  count: 3,
  sites: [0, 3, 28],
  reefRange: [3, 22],
  homeRadius: 1.429,
  cruiseSpeed: 0.149,
  stroke: [0.065, 0.71],
});
