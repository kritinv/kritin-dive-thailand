import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/regional-fishes.md.
export default regionalFish({
  name: "Wolf cardinalfish",
  scientificName: "Cheilodipterus artus",
  shape: "cardinal",
  proportions: [1.051, 0.927],
  body: "#c8d6d6",
  accent: "#222630",
  mark: "stripes7",
  length: 0.12,
  count: 6,
  sites: [5, 9, 13, 14, 15, 24, 27, 38, 39],
  reefRange: [10, 33],
  homeRadius: 2.47,
  cruiseSpeed: 0.189,
  stroke: [0.063, 0.538],
});
