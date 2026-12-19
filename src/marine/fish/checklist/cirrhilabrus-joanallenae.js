import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/checklist.md.
export default regionalFish({
  name: "Andaman fairy wrasse",
  scientificName: "Cirrhilabrus joanallenae",
  fieldMarks: "Red back on rose",
  shape: "forked",
  proportions: [0.935, 0.935],
  body: "#c7736b",
  accent: "#cb3539",
  mark: "back",
  length: 0.07,
  count: 5,
  sites: [5, 24, 25],
  reefRange: [6, 29],
  homeRadius: 1.872,
  cruiseSpeed: 0.227,
  stroke: [0.082, 0.535],
});
