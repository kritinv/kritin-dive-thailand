import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/checklist.md.
export default regionalFish({
  name: "Shortfin scad",
  scientificName: "Decapterus macrosoma",
  fieldMarks: "Navy back on silver",
  shape: "fusilier",
  proportions: [0.878, 0.928],
  body: "#b9c7ce",
  accent: "#24324b",
  mark: "back",
  length: 0.21,
  count: 28,
  sites: [0, 1, 4, 5],
  reefRange: [7, 31],
  homeRadius: 5.17,
  cruiseSpeed: 0.597,
  stroke: [0.101, 0.31],
});
