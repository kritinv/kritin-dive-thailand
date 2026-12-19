import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 24. See docs/regional-fishes.md.
export default regionalFish({
  name: "Bigscale soldierfish",
  scientificName: "Myripristis berndti",
  shape: "soldier",
  proportions: [1.043, 1.079],
  body: "#ce4739",
  accent: "#f1c528",
  mark: "tail",
  length: 0.19,
  count: 10,
  sites: [4, 8, 27, 28],
  reefRange: [7, 27],
  homeRadius: 3.18,
  cruiseSpeed: 0.238,
  stroke: [0.091, 0.546],
});
