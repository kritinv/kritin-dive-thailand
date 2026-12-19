import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/regional-fishes.md.
export default regionalFish({
  name: "Philippine damsel",
  scientificName: "Pomacentrus philippinus",
  shape: "damsel",
  proportions: [0.983, 0.91],
  body: "#2856a9",
  accent: "#222630",
  mark: "spot",
  length: 0.08,
  count: 2,
  sites: [1, 4, 27],
  reefRange: [3, 27],
  homeRadius: 2.54,
  cruiseSpeed: 0.142,
  stroke: [0.085, 0.74],
});
