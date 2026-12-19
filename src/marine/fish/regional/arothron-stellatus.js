import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 43. See docs/regional-fishes.md.
export default regionalFish({
  name: "Starry puffer",
  scientificName: "Arothron stellatus",
  shape: "puffer",
  proportions: [0.994, 1.089],
  body: "#f5ead8",
  accent: "#222630",
  mark: "dots",
  length: 0.46,
  count: 1,
  sites: [6, 15, 18, 20, 22, 28],
  reefRange: [3, 27],
  homeRadius: 3.03,
  cruiseSpeed: 0.446,
  stroke: [0.095, 0.4],
});
