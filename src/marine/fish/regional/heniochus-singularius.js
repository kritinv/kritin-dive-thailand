import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 33. See docs/regional-fishes.md.
export default regionalFish({
  name: "Singular bannerfish",
  scientificName: "Heniochus singularius",
  shape: "butterfly",
  proportions: [1.08, 0.937],
  body: "#f5ead8",
  accent: "#222630",
  mark: "bars3",
  length: 0.19,
  count: 2,
  sites: [0, 20, 23, 38, 39],
  reefRange: [3, 27],
  homeRadius: 3.05,
  cruiseSpeed: 0.239,
  stroke: [0.069, 0.499],
});
