import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Whitemargin unicornfish",
  scientificName: "Naso mcdadei",
  shape: "tang",
  proportions: [0.934, 1.001],
  body: "#c8d6d6",
  accent: "#485363",
  mark: "plain",
  length: 0.41,
  count: 3,
  sites: [1, 25, 28],
  reefRange: [3, 27],
  homeRadius: 3.01,
  cruiseSpeed: 0.412,
  stroke: [0.074, 0.626],
});
