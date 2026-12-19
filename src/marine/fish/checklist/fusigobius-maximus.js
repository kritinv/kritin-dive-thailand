import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Large sand goby",
  scientificName: "Fusigobius maximus",
  fieldMarks: "Bronze flecks on cream",
  shape: "goby",
  proportions: [1.058, 0.943],
  body: "#f2deb9",
  accent: "#b2814e",
  mark: "dots",
  length: 0.07,
  count: 1,
  sites: [21, 25, 26],
  reefRange: [6, 23],
  homeRadius: 0.764,
  cruiseSpeed: 0.077,
  stroke: [0.07, 0.817],
});
