import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 42. See docs/checklist.md.
export default regionalFish({
  name: "Starry triggerfish",
  scientificName: "Abalistes stellatus",
  fieldMarks: "White spots on sage",
  shape: "trigger",
  proportions: [0.959, 1.057],
  body: "#809d8a",
  accent: "#f8f4e7",
  mark: "spots",
  length: 0.33,
  count: 1,
  sites: [21, 25, 29],
  reefRange: [4, 22],
  homeRadius: 2.056,
  cruiseSpeed: 0.244,
  stroke: [0.031, 0.695],
});
