import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 42. See docs/checklist.md.
export default regionalFish({
  name: "Pinktail triggerfish",
  scientificName: "Melichthys vidua",
  fieldMarks: "Pink tail on charcoal",
  shape: "trigger",
  proportions: [1.046, 0.947],
  body: "#30343a",
  accent: "#d67a85",
  mark: "tail",
  length: 0.24,
  count: 3,
  sites: [1, 4, 27, 38, 39],
  reefRange: [9, 30],
  homeRadius: 5.543,
  cruiseSpeed: 0.691,
  stroke: [0.034, 0.679],
});
