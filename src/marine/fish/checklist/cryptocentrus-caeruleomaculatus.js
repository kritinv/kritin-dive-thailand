import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Blue-spotted shrimpgoby",
  scientificName: "Cryptocentrus caeruleomaculatus",
  fieldMarks: "Ice flecks on bronze",
  shape: "goby",
  proportions: [0.966, 1.04],
  body: "#b2814e",
  accent: "#b3dae3",
  mark: "dots",
  length: 0.09,
  count: 2,
  sites: [8, 20, 29],
  reefRange: [6, 23],
  homeRadius: 0.753,
  cruiseSpeed: 0.082,
  stroke: [0.071, 0.841],
});
