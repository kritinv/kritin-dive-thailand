import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 24. See docs/regional-fishes.md.
export default regionalFish({
  name: "Shoulderbar soldierfish",
  scientificName: "Myripristis kuntee",
  shape: "soldier",
  proportions: [0.959, 0.997],
  body: "#ce4739",
  accent: "#c8d6d6",
  mark: "collar",
  length: 0.15,
  count: 8,
  sites: [2, 4, 20, 28],
  reefRange: [10, 26],
  homeRadius: 2.54,
  cruiseSpeed: 0.219,
  stroke: [0.072, 0.508],
});
