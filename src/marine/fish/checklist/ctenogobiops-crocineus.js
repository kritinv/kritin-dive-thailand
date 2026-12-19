import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Saffron shrimpgoby",
  scientificName: "Ctenogobiops crocineus",
  fieldMarks: "Rust spots on pearl",
  shape: "goby",
  proportions: [1.048, 1.039],
  body: "#d9d7c5",
  accent: "#b85f39",
  mark: "spots",
  length: 0.05,
  count: 2,
  sites: [24, 25, 26],
  reefRange: [5, 21],
  homeRadius: 0.752,
  cruiseSpeed: 0.061,
  stroke: [0.069, 0.833],
});
