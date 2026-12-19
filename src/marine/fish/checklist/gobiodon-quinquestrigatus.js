import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Five-lined coral goby",
  scientificName: "Gobiodon quinquestrigatus",
  fieldMarks: "Blue fine lines on rust",
  shape: "goby",
  proportions: [1.055, 0.94],
  body: "#b85f39",
  accent: "#327dc0",
  mark: "lines",
  length: 0.04,
  count: 2,
  sites: [0, 22, 28],
  reefRange: [5, 20],
  homeRadius: 0.623,
  cruiseSpeed: 0.053,
  stroke: [0.067, 0.841],
});
