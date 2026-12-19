import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 31. See docs/checklist.md.
export default regionalFish({
  name: "Blue-spotted large-eye bream",
  scientificName: "Gymnocranius microdon",
  fieldMarks: "Azure flecks on pewter",
  shape: "bream",
  proportions: [0.957, 1.031],
  body: "#989c97",
  accent: "#2696c9",
  mark: "dots",
  length: 0.28,
  count: 2,
  sites: [8, 20, 24],
  reefRange: [6, 21],
  homeRadius: 3.087,
  cruiseSpeed: 0.374,
  stroke: [0.082, 0.545],
});
