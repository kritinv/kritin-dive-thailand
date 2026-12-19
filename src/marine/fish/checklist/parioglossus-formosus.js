import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/checklist.md.
export default regionalFish({
  name: "Beautiful dartfish",
  scientificName: "Parioglossus formosus",
  fieldMarks: "Black side stripe on pearl",
  shape: "dart",
  proportions: [0.817, 0.983],
  body: "#d9d7c5",
  accent: "#17151c",
  mark: "stripe",
  length: 0.04,
  count: 7,
  sites: [20, 23, 28],
  reefRange: [3, 19],
  homeRadius: 2.492,
  cruiseSpeed: 0.249,
  stroke: [0.087, 0.534],
});
