import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/checklist.md.
export default regionalFish({
  name: "Dusky tilefish",
  scientificName: "Hoplolatilus cuniculus",
  fieldMarks: "Blue side stripe on gray",
  shape: "dart",
  proportions: [0.925, 1.025],
  body: "#82868b",
  accent: "#327dc0",
  mark: "stripe",
  length: 0.12,
  count: 2,
  sites: [8, 20, 23],
  reefRange: [7, 29],
  homeRadius: 2.249,
  cruiseSpeed: 0.271,
  stroke: [0.081, 0.509],
});
