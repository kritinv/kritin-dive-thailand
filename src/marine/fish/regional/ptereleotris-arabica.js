import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Arabian dartfish",
  scientificName: "Ptereleotris arabica",
  shape: "dart",
  proportions: [1.057, 0.964],
  body: "#c8d6d6",
  accent: "#485363",
  mark: "stripe",
  length: 0.1,
  count: 3,
  sites: [5, 20, 29],
  reefRange: [3, 22],
  homeRadius: 1.47,
  cruiseSpeed: 0.124,
  stroke: [0.097, 0.562],
});
