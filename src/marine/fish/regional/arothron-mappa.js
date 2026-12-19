import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 43. See docs/regional-fishes.md.
export default regionalFish({
  name: "Map puffer",
  scientificName: "Arothron mappa",
  shape: "puffer",
  proportions: [1.079, 0.932],
  body: "#918269",
  accent: "#835439",
  mark: "lines",
  length: 0.37,
  count: 1,
  sites: [8, 20, 23, 38, 39],
  reefRange: [3, 27],
  homeRadius: 3.13,
  cruiseSpeed: 0.338,
  stroke: [0.088, 0.507],
});
