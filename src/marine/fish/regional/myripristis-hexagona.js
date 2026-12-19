import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 24. See docs/regional-fishes.md.
export default regionalFish({
  name: "Doubletooth soldierfish",
  scientificName: "Myripristis hexagona",
  shape: "soldier",
  proportions: [0.976, 0.972],
  body: "#ce4739",
  accent: "#485363",
  mark: "collar",
  length: 0.17,
  count: 5,
  sites: [0, 4, 13, 16, 18, 25, 26],
  reefRange: [6, 32],
  homeRadius: 2.9,
  cruiseSpeed: 0.246,
  stroke: [0.108, 0.597],
});
