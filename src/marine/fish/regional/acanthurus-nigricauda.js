import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Epaulette surgeonfish",
  scientificName: "Acanthurus nigricauda",
  shape: "tang",
  proportions: [1.037, 0.952],
  body: "#918269",
  accent: "#485363",
  mark: "stripe",
  length: 0.26,
  count: 2,
  sites: [2, 24, 27],
  reefRange: [3, 27],
  homeRadius: 3.33,
  cruiseSpeed: 0.331,
  stroke: [0.082, 0.609],
});
