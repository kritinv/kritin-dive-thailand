import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Queensland dwarfgoby",
  scientificName: "Eviota queenslandica",
  fieldMarks: "Red spots on champagne",
  shape: "goby",
  proportions: [0.976, 0.967],
  body: "#ddccb4",
  accent: "#cb3539",
  mark: "spots",
  length: 0.02,
  count: 2,
  sites: [3, 22, 28],
  reefRange: [3, 22],
  homeRadius: 0.679,
  cruiseSpeed: 0.046,
  stroke: [0.069, 0.825],
});
