import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/checklist.md.
export default regionalFish({
  name: "Urchin cardinalfish",
  scientificName: "Siphamia tubifer",
  fieldMarks: "Brown side stripe on bronze",
  shape: "cardinal",
  proportions: [0.973, 1.034],
  body: "#b2814e",
  accent: "#775439",
  mark: "stripe",
  length: 0.05,
  count: 7,
  sites: [3, 21, 23],
  reefRange: [3, 21],
  homeRadius: 1.35,
  cruiseSpeed: 0.123,
  stroke: [0.07, 0.697],
});
