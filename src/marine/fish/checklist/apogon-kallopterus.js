import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/checklist.md.
export default regionalFish({
  name: "Iridescent cardinalfish",
  scientificName: "Apogon kallopterus",
  fieldMarks: "Charcoal side stripe on bronze",
  shape: "cardinal",
  proportions: [0.925, 1.025],
  body: "#b2814e",
  accent: "#30343a",
  mark: "stripe",
  length: 0.1,
  count: 3,
  sites: [3, 5, 20],
  reefRange: [8, 28],
  homeRadius: 1.67,
  cruiseSpeed: 0.171,
  stroke: [0.068, 0.696],
});
