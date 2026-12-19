import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 39. See docs/checklist.md.
export default regionalFish({
  name: "Girdled reefgoby",
  scientificName: "Priolepis cinctus",
  fieldMarks: "Pearl bars on amber",
  shape: "goby",
  proportions: [0.95, 1.037],
  body: "#e59525",
  accent: "#d9d7c5",
  mark: "bars6",
  length: 0.04,
  count: 1,
  sites: [3, 20, 27],
  reefRange: [6, 29],
  homeRadius: 0.697,
  cruiseSpeed: 0.066,
  stroke: [0.065, 0.83],
});
