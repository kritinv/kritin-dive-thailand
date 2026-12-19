import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/checklist.md.
export default regionalFish({
  name: "Candelamoa parrotfish",
  scientificName: "Hipposcarus harid",
  fieldMarks: "Mint underside on teal",
  shape: "beaked",
  proportions: [1.046, 1.058],
  body: "#377979",
  accent: "#5bbdb2",
  mark: "belly",
  length: 0.43,
  count: 4,
  sites: [4, 24, 25],
  reefRange: [4, 20],
  homeRadius: 3.016,
  cruiseSpeed: 0.459,
  stroke: [0.089, 0.556],
});
