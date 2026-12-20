import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Bluefin unicornfish",
  scientificName: "Naso caeruleacauda",
  shape: "tang",
  proportions: [0.976, 1.011],
  body: "#485363",
  accent: "#2856a9",
  mark: "tail",
  length: 0.35,
  count: 3,
  sites: [5, 21, 26],
  reefRange: [3, 27],
  homeRadius: 3.17,
  cruiseSpeed: 0.327,
  stroke: [0.107, 0.618],
});
