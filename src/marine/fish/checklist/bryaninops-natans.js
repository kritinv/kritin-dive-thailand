import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 37. See docs/checklist.md.
export default regionalFish({
  name: "Redeye goby",
  scientificName: "Bryaninops natans",
  fieldMarks: "Red face on pearl",
  shape: "goby",
  proportions: [1.039, 0.942],
  body: "#d9d7c5",
  accent: "#cb3539",
  mark: "face",
  length: 0.02,
  count: 6,
  sites: [0, 20, 28],
  reefRange: [5, 21],
  homeRadius: 0.554,
  cruiseSpeed: 0.056,
  stroke: [0.074, 0.847],
});
