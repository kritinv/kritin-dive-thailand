import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/regional-fishes.md.
export default regionalFish({
  name: "Mangrove cardinalfish",
  scientificName: "Fowleria vaiulae",
  shape: "cardinal",
  proportions: [1.045, 1.023],
  body: "#835439",
  accent: "#ce4739",
  mark: "spots",
  length: 0.06,
  count: 9,
  sites: [2, 9, 27, 28],
  reefRange: [6, 31],
  homeRadius: 2.66,
  cruiseSpeed: 0.171,
  stroke: [0.064, 0.585],
});
