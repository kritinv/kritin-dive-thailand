import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/checklist.md.
export default regionalFish({
  name: "Similar damselfish",
  scientificName: "Pomacentrus similis",
  fieldMarks: "Yellow tail on blue",
  shape: "damsel",
  proportions: [0.954, 0.926],
  body: "#327dc0",
  accent: "#f7d33e",
  mark: "tail",
  length: 0.06,
  count: 9,
  sites: [8, 20, 21, 22],
  reefRange: [4, 20],
  homeRadius: 1.793,
  cruiseSpeed: 0.23,
  stroke: [0.088, 0.494],
});
