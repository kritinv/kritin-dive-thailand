import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/checklist.md.
export default regionalFish({
  name: "White damsel",
  scientificName: "Dischistodus perspicillatus",
  fieldMarks: "Yellow face on pearl",
  shape: "damsel",
  proportions: [0.999, 0.935],
  body: "#d9d7c5",
  accent: "#f7d33e",
  mark: "face",
  length: 0.13,
  count: 1,
  sites: [3, 24, 26],
  reefRange: [4, 22],
  homeRadius: 2.342,
  cruiseSpeed: 0.301,
  stroke: [0.086, 0.484],
});
