import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/checklist.md.
export default regionalFish({
  name: "Kaleidos wrasse",
  scientificName: "Pseudojuloides kaleidos",
  fieldMarks: "Pink side stripe on green",
  shape: "forked",
  proportions: [0.969, 0.92],
  body: "#4d9879",
  accent: "#d67a85",
  mark: "stripe",
  length: 0.1,
  count: 2,
  sites: [0, 20, 23],
  reefRange: [7, 29],
  homeRadius: 2.539,
  cruiseSpeed: 0.234,
  stroke: [0.079, 0.542],
});
