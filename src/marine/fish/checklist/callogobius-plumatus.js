import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 37. See docs/checklist.md.
export default regionalFish({
  name: "Feather goby",
  scientificName: "Callogobius plumatus",
  fieldMarks: "Brown bars on beige",
  shape: "goby",
  proportions: [0.959, 1.03],
  body: "#cdb790",
  accent: "#775439",
  mark: "bars5",
  length: 0.05,
  count: 1,
  sites: [8, 21, 29],
  reefRange: [4, 12],
  homeRadius: 0.704,
  cruiseSpeed: 0.068,
  stroke: [0.065, 0.808],
});
