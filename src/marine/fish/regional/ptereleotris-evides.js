import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Blackfin dartfish",
  scientificName: "Ptereleotris evides",
  shape: "dart",
  proportions: [0.939, 0.916],
  body: "#c8d6d6",
  accent: "#222630",
  mark: "tail",
  length: 0.11,
  count: 3,
  sites: [3, 8, 27],
  reefRange: [3, 19],
  homeRadius: 1.56,
  cruiseSpeed: 0.109,
  stroke: [0.094, 0.406],
});
