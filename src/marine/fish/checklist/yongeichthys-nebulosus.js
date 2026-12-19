import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/checklist.md.
export default regionalFish({
  name: "Shadow goby",
  scientificName: "Yongeichthys nebulosus",
  fieldMarks: "Brown spots on beige",
  shape: "goby",
  proportions: [0.94, 0.983],
  body: "#cdb790",
  accent: "#775439",
  mark: "spots",
  length: 0.09,
  count: 1,
  sites: [8, 25, 29],
  reefRange: [6, 23],
  homeRadius: 0.811,
  cruiseSpeed: 0.087,
  stroke: [0.071, 0.822],
});
