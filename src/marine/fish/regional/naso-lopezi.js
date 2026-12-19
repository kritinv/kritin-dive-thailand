import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Elongate unicornfish",
  scientificName: "Naso lopezi",
  shape: "tang",
  proportions: [0.995, 0.983],
  body: "#c8d6d6",
  accent: "#918269",
  mark: "dots",
  length: 0.39,
  count: 3,
  sites: [4, 25, 28],
  reefRange: [3, 27],
  homeRadius: 3.49,
  cruiseSpeed: 0.355,
  stroke: [0.113, 0.459],
});
