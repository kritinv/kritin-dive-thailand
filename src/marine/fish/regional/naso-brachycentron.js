import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Humpback unicornfish",
  scientificName: "Naso brachycentron",
  shape: "tang",
  proportions: [0.983, 1.074],
  body: "#485363",
  accent: "#918269",
  mark: "back",
  length: 0.37,
  count: 2,
  sites: [24, 25, 27],
  reefRange: [3, 27],
  homeRadius: 2.94,
  cruiseSpeed: 0.369,
  stroke: [0.089, 0.45],
});
