import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/checklist.md.
export default regionalFish({
  name: "Oxeye scad",
  scientificName: "Selar boops",
  fieldMarks: "Gold side stripe on silver",
  shape: "fusilier",
  proportions: [0.845, 1.078],
  body: "#b9c7ce",
  accent: "#d9a031",
  mark: "stripe",
  length: 0.17,
  count: 26,
  sites: [0, 2, 3, 5],
  reefRange: [9, 30],
  homeRadius: 4.846,
  cruiseSpeed: 0.585,
  stroke: [0.108, 0.242],
});
