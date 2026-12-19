import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 39. See docs/checklist.md.
export default regionalFish({
  name: "Half-barred reefgoby",
  scientificName: "Priolepis semidoliatus",
  fieldMarks: "White bars on amber",
  shape: "goby",
  proportions: [0.989, 0.959],
  body: "#e59525",
  accent: "#f8f4e7",
  mark: "bars5",
  length: 0.04,
  count: 1,
  sites: [0, 4, 20],
  reefRange: [7, 26],
  homeRadius: 0.514,
  cruiseSpeed: 0.071,
  stroke: [0.065, 0.844],
});
