import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/checklist.md.
export default regionalFish({
  name: "Torpedo scad",
  scientificName: "Megalaspis cordyla",
  fieldMarks: "Teal back on silver",
  shape: "fusilier",
  proportions: [0.963, 0.924],
  body: "#b9c7ce",
  accent: "#377979",
  mark: "back",
  length: 0.29,
  count: 13,
  sites: [1, 3, 24, 27],
  reefRange: [8, 31],
  homeRadius: 5.393,
  cruiseSpeed: 0.657,
  stroke: [0.107, 0.291],
});
