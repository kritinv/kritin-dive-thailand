import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 30. See docs/checklist.md.
export default regionalFish({
  name: "Green jobfish",
  scientificName: "Aprion virescens",
  fieldMarks: "Teal back on sage",
  shape: "snapper",
  proportions: [0.999, 0.945],
  body: "#809d8a",
  accent: "#377979",
  mark: "back",
  length: 0.52,
  count: 2,
  sites: [3, 5, 27],
  reefRange: [7, 30],
  homeRadius: 6.417,
  cruiseSpeed: 0.911,
  stroke: [0.105, 0.266],
});
