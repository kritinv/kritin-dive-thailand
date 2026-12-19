import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 33. See docs/regional-fishes.md.
export default regionalFish({
  name: "Ternate chromis",
  scientificName: "Chromis ternatensis",
  shape: "damsel",
  proportions: [1.062, 0.915],
  body: "#f5ead8",
  accent: "#485363",
  mark: "tail",
  length: 0.08,
  count: 10,
  sites: [5, 24, 26, 27],
  reefRange: [3, 27],
  homeRadius: 2.97,
  cruiseSpeed: 0.171,
  stroke: [0.094, 0.395],
});
