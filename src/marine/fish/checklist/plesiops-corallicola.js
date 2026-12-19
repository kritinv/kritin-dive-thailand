import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/checklist.md.
export default regionalFish({
  name: "Coral longfin",
  scientificName: "Plesiops corallicola",
  fieldMarks: "Azure flecks on umber",
  shape: "basslet",
  proportions: [1.008, 0.965],
  body: "#5c4535",
  accent: "#2696c9",
  mark: "dots",
  length: 0.1,
  count: 1,
  sites: [4, 21, 25],
  reefRange: [8, 26],
  homeRadius: 2.019,
  cruiseSpeed: 0.27,
  stroke: [0.088, 0.489],
});
