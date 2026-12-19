import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 33. See docs/regional-fishes.md.
export default regionalFish({
  name: "Goldengirdled coralfish",
  scientificName: "Coradion chrysozonus",
  shape: "butterfly",
  proportions: [1.099, 0.946],
  body: "#f5ead8",
  accent: "#e17831",
  mark: "bars3",
  length: 0.13,
  count: 2,
  sites: [3, 26, 28, 38, 39],
  reefRange: [3, 27],
  homeRadius: 3.01,
  cruiseSpeed: 0.203,
  stroke: [0.111, 0.466],
});
