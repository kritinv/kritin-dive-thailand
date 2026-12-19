import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/checklist.md.
export default regionalFish({
  name: "Snooty wrasse",
  scientificName: "Cheilinus oxycephalus",
  fieldMarks: "Pearl mottling on umber",
  shape: "rounded",
  proportions: [1.042, 1.025],
  body: "#5c4535",
  accent: "#d9d7c5",
  mark: "cloud",
  length: 0.13,
  count: 1,
  sites: [3, 20, 29],
  reefRange: [5, 22],
  homeRadius: 2.338,
  cruiseSpeed: 0.254,
  stroke: [0.081, 0.496],
});
