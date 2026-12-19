import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/regional-fishes.md.
export default regionalFish({
  name: "Plain cardinalfish",
  scientificName: "Fowleria aurita",
  shape: "cardinal",
  proportions: [0.928, 0.991],
  body: "#835439",
  accent: "#485363",
  mark: "spot",
  length: 0.06,
  count: 5,
  sites: [0, 4, 26, 27],
  reefRange: [10, 28],
  homeRadius: 2.54,
  cruiseSpeed: 0.153,
  stroke: [0.072, 0.778],
});
