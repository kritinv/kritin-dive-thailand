import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/checklist.md.
export default regionalFish({
  name: "Yellow tilefish",
  scientificName: "Hoplolatilus luteus",
  fieldMarks: "Yellow back on lemon",
  shape: "dart",
  proportions: [0.863, 1.01],
  body: "#efc525",
  accent: "#f7d33e",
  mark: "back",
  length: 0.11,
  count: 2,
  sites: [4, 21, 24],
  reefRange: [6, 29],
  homeRadius: 2.193,
  cruiseSpeed: 0.288,
  stroke: [0.08, 0.542],
});
