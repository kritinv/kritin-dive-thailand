import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/checklist.md.
export default regionalFish({
  name: "Blue-lined longfin",
  scientificName: "Plesiops caeruleolineatus",
  fieldMarks: "Azure fine lines on charcoal",
  shape: "basslet",
  proportions: [1.004, 1.039],
  body: "#30343a",
  accent: "#2696c9",
  mark: "lines",
  length: 0.07,
  count: 1,
  sites: [0, 4, 27],
  reefRange: [7, 29],
  homeRadius: 2.067,
  cruiseSpeed: 0.218,
  stroke: [0.086, 0.509],
});
