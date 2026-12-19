import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 24. See docs/checklist.md.
export default regionalFish({
  name: "Whitetip soldierfish",
  scientificName: "Myripristis vittatus",
  fieldMarks: "A large eye and pale tips on red fins",
  shape: "soldier",
  proportions: [1.058, 0.948],
  body: "#cb3539",
  accent: "#f8f4e7",
  mark: "rim",
  length: 0.19,
  count: 4,
  sites: [4, 5, 21],
  reefRange: [7, 26],
  homeRadius: 2.721,
  cruiseSpeed: 0.326,
  stroke: [0.081, 0.559],
});
