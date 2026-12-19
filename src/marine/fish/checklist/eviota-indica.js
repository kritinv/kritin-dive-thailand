import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Indian dwarfgoby",
  scientificName: "Eviota indica",
  fieldMarks: "Rust flecks on champagne",
  shape: "goby",
  proportions: [0.981, 1.052],
  body: "#ddccb4",
  accent: "#b85f39",
  mark: "dots",
  length: 0.02,
  count: 2,
  sites: [1, 25, 29],
  reefRange: [4, 22],
  homeRadius: 0.489,
  cruiseSpeed: 0.048,
  stroke: [0.067, 0.828],
});
