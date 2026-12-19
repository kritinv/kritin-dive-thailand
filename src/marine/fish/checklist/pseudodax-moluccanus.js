import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/checklist.md.
export default regionalFish({
  name: "Chiseltooth wrasse",
  scientificName: "Pseudodax moluccanus",
  fieldMarks: "Mint fin edges on gray",
  shape: "forked",
  proportions: [1.037, 1.004],
  body: "#82868b",
  accent: "#5bbdb2",
  mark: "rim",
  length: 0.19,
  count: 1,
  sites: [3, 20, 23],
  reefRange: [4, 21],
  homeRadius: 2.673,
  cruiseSpeed: 0.307,
  stroke: [0.084, 0.547],
});
