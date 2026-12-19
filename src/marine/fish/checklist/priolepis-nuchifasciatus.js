import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 39. See docs/checklist.md.
export default regionalFish({
  name: "Neckband goby",
  scientificName: "Priolepis nuchifasciatus",
  fieldMarks: "Pearl shoulder band on coral",
  shape: "goby",
  proportions: [1.013, 1.066],
  body: "#e55c44",
  accent: "#d9d7c5",
  mark: "collar",
  length: 0.03,
  count: 1,
  sites: [22, 23, 24],
  reefRange: [8, 28],
  homeRadius: 0.65,
  cruiseSpeed: 0.047,
  stroke: [0.069, 0.826],
});
