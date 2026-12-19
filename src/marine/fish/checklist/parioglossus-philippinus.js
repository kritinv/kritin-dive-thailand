import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/checklist.md.
export default regionalFish({
  name: "Philippine dartfish",
  scientificName: "Parioglossus philippinus",
  fieldMarks: "Coal side stripe on silver",
  shape: "dart",
  proportions: [0.904, 0.972],
  body: "#b9c7ce",
  accent: "#262527",
  mark: "stripe",
  length: 0.04,
  count: 8,
  sites: [1, 23, 24, 25],
  reefRange: [3, 20],
  homeRadius: 1.919,
  cruiseSpeed: 0.238,
  stroke: [0.085, 0.526],
});
