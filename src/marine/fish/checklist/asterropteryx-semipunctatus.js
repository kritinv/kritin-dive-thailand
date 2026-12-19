import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 37. See docs/checklist.md.
export default regionalFish({
  name: "Starry goby",
  scientificName: "Asterropteryx semipunctatus",
  fieldMarks: "Azure flecks on umber",
  shape: "goby",
  proportions: [1.024, 1.057],
  body: "#5c4535",
  accent: "#2696c9",
  mark: "dots",
  length: 0.05,
  count: 2,
  sites: [20, 25, 28],
  reefRange: [3, 15],
  homeRadius: 0.526,
  cruiseSpeed: 0.069,
  stroke: [0.069, 0.781],
});
