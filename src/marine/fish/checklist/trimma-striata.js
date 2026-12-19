import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 39. See docs/checklist.md.
export default regionalFish({
  name: "Striped pygmygoby",
  scientificName: "Trimma striata",
  fieldMarks: "Yellow side stripe on pink",
  shape: "goby",
  proportions: [0.935, 1.041],
  body: "#d67a85",
  accent: "#f7d33e",
  mark: "stripe",
  length: 0.03,
  count: 2,
  sites: [4, 22, 27],
  reefRange: [6, 26],
  homeRadius: 0.449,
  cruiseSpeed: 0.055,
  stroke: [0.074, 0.799],
});
