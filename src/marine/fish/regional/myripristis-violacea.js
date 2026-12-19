import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 24. See docs/regional-fishes.md.
export default regionalFish({
  name: "Violet soldierfish",
  scientificName: "Myripristis violacea",
  shape: "soldier",
  proportions: [0.988, 1.008],
  body: "#855daa",
  accent: "#ce4739",
  mark: "collar",
  length: 0.18,
  count: 10,
  sites: [3, 26, 27, 28],
  reefRange: [6, 25],
  homeRadius: 2.8,
  cruiseSpeed: 0.221,
  stroke: [0.1, 0.546],
});
