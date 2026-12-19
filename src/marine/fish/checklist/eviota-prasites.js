import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Prasites dwarfgoby",
  scientificName: "Eviota prasites",
  fieldMarks: "Orange flecks on sage",
  shape: "goby",
  proportions: [0.979, 0.931],
  body: "#809d8a",
  accent: "#e06d22",
  mark: "dots",
  length: 0.02,
  count: 2,
  sites: [8, 25, 28],
  reefRange: [3, 14],
  homeRadius: 0.464,
  cruiseSpeed: 0.05,
  stroke: [0.066, 0.848],
});
