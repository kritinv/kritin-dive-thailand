import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/regional-fishes.md.
export default regionalFish({
  name: "Orange-lined cardinalfish",
  scientificName: "Archamia fucata",
  shape: "cardinal",
  proportions: [1.061, 1.026],
  body: "#c8d6d6",
  accent: "#e17831",
  mark: "bars9",
  length: 0.08,
  count: 9,
  sites: [0, 1, 6, 16, 19, 26, 27],
  reefRange: [8, 31],
  homeRadius: 2.53,
  cruiseSpeed: 0.156,
  stroke: [0.081, 0.453],
});
