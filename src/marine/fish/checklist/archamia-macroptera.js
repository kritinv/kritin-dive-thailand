import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/checklist.md.
export default regionalFish({
  name: "Meyer’s cardinalfish",
  scientificName: "Archamia macroptera",
  fieldMarks: "Orange fine lines on champagne",
  shape: "cardinal",
  proportions: [1.013, 1.065],
  body: "#ddccb4",
  accent: "#e06d22",
  mark: "lines",
  length: 0.08,
  count: 11,
  sites: [4, 22, 24, 25],
  reefRange: [4, 19],
  homeRadius: 1.431,
  cruiseSpeed: 0.148,
  stroke: [0.068, 0.673],
});
