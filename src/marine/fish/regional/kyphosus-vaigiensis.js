import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 32. See docs/regional-fishes.md.
export default regionalFish({
  name: "Brassy chub",
  scientificName: "Kyphosus vaigiensis",
  shape: "grunt",
  proportions: [0.964, 0.989],
  body: "#c8d6d6",
  accent: "#918269",
  mark: "stripes7",
  length: 0.38,
  count: 2,
  sites: [0, 2, 6, 12, 13, 29],
  reefRange: [3, 27],
  homeRadius: 3.61,
  cruiseSpeed: 0.342,
  stroke: [0.086, 0.767],
});
