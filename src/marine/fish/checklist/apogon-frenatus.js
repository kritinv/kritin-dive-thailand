import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/checklist.md.
export default regionalFish({
  name: "Bridled cardinalfish",
  scientificName: "Apogon frenatus",
  fieldMarks: "Maroon side stripe on peach",
  shape: "cardinal",
  proportions: [1.004, 0.933],
  body: "#e7b591",
  accent: "#722434",
  mark: "stripe",
  length: 0.07,
  count: 4,
  sites: [0, 3, 24],
  reefRange: [5, 20],
  homeRadius: 1.507,
  cruiseSpeed: 0.154,
  stroke: [0.066, 0.665],
});
