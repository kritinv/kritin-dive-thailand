import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Bluebanded shrimpgoby",
  scientificName: "Cryptocentrus cyanotaenia",
  fieldMarks: "Blue fine lines on stone",
  shape: "goby",
  proportions: [0.999, 0.969],
  body: "#8e8981",
  accent: "#327dc0",
  mark: "lines",
  length: 0.1,
  count: 2,
  sites: [20, 24, 25],
  reefRange: [4, 22],
  homeRadius: 0.883,
  cruiseSpeed: 0.098,
  stroke: [0.063, 0.836],
});
