import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Signalfin goby",
  scientificName: "Fusigobius signipinnis",
  fieldMarks: "Orange flecks on cream",
  shape: "goby",
  proportions: [0.972, 0.921],
  body: "#f2deb9",
  accent: "#e06d22",
  mark: "dots",
  length: 0.04,
  count: 1,
  sites: [20, 21, 25],
  reefRange: [4, 21],
  homeRadius: 0.633,
  cruiseSpeed: 0.054,
  stroke: [0.066, 0.801],
});
