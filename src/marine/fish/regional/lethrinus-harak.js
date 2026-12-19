import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 31. See docs/regional-fishes.md.
export default regionalFish({
  name: "Thumbprint emperor",
  scientificName: "Lethrinus harak",
  shape: "bream",
  proportions: [1.085, 0.921],
  body: "#c8d6d6",
  accent: "#222630",
  mark: "spot",
  length: 0.28,
  count: 3,
  sites: [1, 12, 16, 19, 24, 28],
  reefRange: [3, 27],
  homeRadius: 2.84,
  cruiseSpeed: 0.253,
  stroke: [0.105, 0.512],
});
