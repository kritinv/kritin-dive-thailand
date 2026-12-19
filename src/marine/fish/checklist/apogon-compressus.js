import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/checklist.md.
export default regionalFish({
  name: "Ochre-striped cardinalfish",
  scientificName: "Apogon compressus",
  fieldMarks: "Rust stripes on pearl",
  shape: "cardinal",
  proportions: [1.017, 0.931],
  body: "#d9d7c5",
  accent: "#b85f39",
  mark: "stripes6",
  length: 0.08,
  count: 7,
  sites: [1, 8, 29],
  reefRange: [3, 19],
  homeRadius: 1.577,
  cruiseSpeed: 0.145,
  stroke: [0.071, 0.67],
});
