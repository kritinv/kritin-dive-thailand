import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Indian mimic surgeonfish",
  scientificName: "Acanthurus tristis",
  shape: "tang",
  proportions: [0.997, 1.087],
  body: "#918269",
  accent: "#485363",
  mark: "rim",
  length: 0.18,
  count: 3,
  sites: [3, 23, 27],
  reefRange: [3, 27],
  homeRadius: 2.77,
  cruiseSpeed: 0.214,
  stroke: [0.068, 0.521],
});
