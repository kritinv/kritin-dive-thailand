import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/regional-fishes.md.
export default regionalFish({
  name: "Dusky farmerfish",
  scientificName: "Stegastes nigricans",
  shape: "damsel",
  proportions: [1.002, 0.922],
  body: "#835439",
  accent: "#222630",
  mark: "back",
  length: 0.1,
  count: 3,
  sites: [2, 14, 17, 18, 20, 27],
  reefRange: [3, 27],
  homeRadius: 2.79,
  cruiseSpeed: 0.167,
  stroke: [0.067, 0.45],
});
