import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 37. See docs/checklist.md.
export default regionalFish({
  name: "Roundfin goby",
  scientificName: "Bathygobius cyclopterus",
  fieldMarks: "Brown spots on gray",
  shape: "goby",
  proportions: [0.971, 0.94],
  body: "#82868b",
  accent: "#775439",
  mark: "spots",
  length: 0.07,
  count: 1,
  sites: [21, 25, 29],
  reefRange: [4, 12],
  homeRadius: 0.706,
  cruiseSpeed: 0.076,
  stroke: [0.071, 0.858],
});
