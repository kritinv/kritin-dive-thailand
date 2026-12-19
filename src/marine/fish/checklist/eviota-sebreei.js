import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Sebree’s dwarfgoby",
  scientificName: "Eviota sebreei",
  fieldMarks: "Brown side stripe on pale",
  shape: "goby",
  proportions: [0.959, 0.977],
  body: "#bdc3b2",
  accent: "#775439",
  mark: "stripe",
  length: 0.02,
  count: 3,
  sites: [23, 28, 29],
  reefRange: [3, 22],
  homeRadius: 0.618,
  cruiseSpeed: 0.052,
  stroke: [0.071, 0.813],
});
