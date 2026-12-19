import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 26. See docs/checklist.md.
export default regionalFish({
  name: "Redmouth grouper",
  scientificName: "Aethaloperca rogaa",
  fieldMarks: "Rust face on coal",
  shape: "hind",
  proportions: [1.043, 0.934],
  body: "#262527",
  accent: "#b85f39",
  mark: "face",
  length: 0.39,
  count: 1,
  sites: [5, 8, 24],
  reefRange: [6, 27],
  homeRadius: 2.856,
  cruiseSpeed: 0.397,
  stroke: [0.079, 0.531],
});
