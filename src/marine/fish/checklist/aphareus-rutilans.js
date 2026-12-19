import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 30. See docs/checklist.md.
export default regionalFish({
  name: "Rusty jobfish",
  scientificName: "Aphareus rutilans",
  fieldMarks: "Wine back on rose",
  shape: "snapper",
  proportions: [1.058, 1.078],
  body: "#c7736b",
  accent: "#802942",
  mark: "back",
  length: 0.44,
  count: 2,
  sites: [4, 5, 24],
  reefRange: [9, 30],
  homeRadius: 6.04,
  cruiseSpeed: 0.862,
  stroke: [0.1, 0.262],
});
