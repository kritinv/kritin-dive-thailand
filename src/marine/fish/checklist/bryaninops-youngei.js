import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 37. See docs/checklist.md.
export default regionalFish({
  name: "Whip coral goby",
  scientificName: "Bryaninops youngei",
  fieldMarks: "Copper side stripe on cream",
  shape: "goby",
  proportions: [1.056, 0.972],
  body: "#f2deb9",
  accent: "#a06943",
  mark: "stripe",
  length: 0.03,
  count: 2,
  sites: [8, 20, 24],
  reefRange: [8, 29],
  homeRadius: 0.536,
  cruiseSpeed: 0.061,
  stroke: [0.065, 0.815],
});
