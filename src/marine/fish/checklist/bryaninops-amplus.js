import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 37. See docs/checklist.md.
export default regionalFish({
  name: "Large whip goby",
  scientificName: "Bryaninops amplus",
  fieldMarks: "Rust side stripe on champagne",
  shape: "goby",
  proportions: [1.001, 0.983],
  body: "#ddccb4",
  accent: "#b85f39",
  mark: "stripe",
  length: 0.04,
  count: 2,
  sites: [21, 22, 27],
  reefRange: [7, 27],
  homeRadius: 0.529,
  cruiseSpeed: 0.061,
  stroke: [0.074, 0.794],
});
