import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Reticulated sandperch",
  scientificName: "Parapercis tetracantha",
  shape: "goby",
  proportions: [1.016, 0.996],
  body: "#f5ead8",
  accent: "#918269",
  mark: "bars8",
  length: 0.13,
  count: 1,
  sites: [22, 23, 29],
  reefRange: [3, 23],
  homeRadius: 0.63,
  cruiseSpeed: 0.117,
  stroke: [0.06, 0.609],
});
