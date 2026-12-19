import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 42. See docs/checklist.md.
export default regionalFish({
  name: "Masked triggerfish",
  scientificName: "Sufflamen fraenatum",
  fieldMarks: "Gold shoulder band on taupe",
  shape: "trigger",
  proportions: [0.972, 0.916],
  body: "#a5947a",
  accent: "#d9a031",
  mark: "collar",
  length: 0.23,
  count: 1,
  sites: [21, 25, 26],
  reefRange: [6, 22],
  homeRadius: 1.672,
  cruiseSpeed: 0.205,
  stroke: [0.031, 0.679],
});
