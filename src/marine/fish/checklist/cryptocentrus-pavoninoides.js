import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Peacock shrimpgoby",
  scientificName: "Cryptocentrus pavoninoides",
  fieldMarks: "Blue flecks on sage",
  shape: "goby",
  proportions: [1.036, 1.068],
  body: "#809d8a",
  accent: "#327dc0",
  mark: "dots",
  length: 0.1,
  count: 1,
  sites: [20, 25, 28],
  reefRange: [4, 22],
  homeRadius: 0.752,
  cruiseSpeed: 0.102,
  stroke: [0.065, 0.844],
});
