import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/checklist.md.
export default regionalFish({
  name: "Lyretail damsel",
  scientificName: "Neopomacentrus bankieri",
  fieldMarks: "Yellow tail on bronze",
  shape: "damsel",
  proportions: [1.049, 1.013],
  body: "#b2814e",
  accent: "#f7d33e",
  mark: "tail",
  length: 0.08,
  count: 9,
  sites: [23, 24, 25, 26],
  reefRange: [8, 26],
  homeRadius: 2.304,
  cruiseSpeed: 0.224,
  stroke: [0.085, 0.525],
});
