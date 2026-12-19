import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Whitespotted shrimpgoby",
  scientificName: "Cryptocentrus leucostictus",
  fieldMarks: "Pearl spots on gray",
  shape: "goby",
  proportions: [1.015, 1.037],
  body: "#82868b",
  accent: "#d9d7c5",
  mark: "spots",
  length: 0.09,
  count: 2,
  sites: [3, 8, 25],
  reefRange: [4, 22],
  homeRadius: 0.659,
  cruiseSpeed: 0.08,
  stroke: [0.072, 0.803],
});
