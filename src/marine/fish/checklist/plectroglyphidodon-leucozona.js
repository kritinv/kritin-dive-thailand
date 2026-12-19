import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/checklist.md.
export default regionalFish({
  name: "Singlebar damsel",
  scientificName: "Plectroglyphidodon leucozona",
  fieldMarks: "Pearl band on charcoal",
  shape: "damsel",
  proportions: [1.043, 1.004],
  body: "#30343a",
  accent: "#d9d7c5",
  mark: "bar",
  length: 0.1,
  count: 1,
  sites: [21, 23, 29],
  reefRange: [4, 20],
  homeRadius: 2.072,
  cruiseSpeed: 0.246,
  stroke: [0.089, 0.525],
});
