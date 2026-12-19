import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/regional-fishes.md.
export default regionalFish({
  name: "Rollands demoiselle",
  scientificName: "Chrysiptera rollandi",
  shape: "damsel",
  proportions: [0.939, 1.015],
  body: "#f5ead8",
  accent: "#222630",
  mark: "saddle",
  length: 0.06,
  count: 2,
  sites: [5, 21, 25],
  reefRange: [3, 27],
  homeRadius: 2.58,
  cruiseSpeed: 0.141,
  stroke: [0.102, 0.392],
});
