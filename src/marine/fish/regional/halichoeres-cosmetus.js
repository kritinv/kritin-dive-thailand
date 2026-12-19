import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/regional-fishes.md.
export default regionalFish({
  name: "Adorned wrasse",
  scientificName: "Halichoeres cosmetus",
  shape: "rounded",
  proportions: [1.006, 1.015],
  body: "#5a9969",
  accent: "#28afbb",
  mark: "lines",
  length: 0.12,
  count: 1,
  sites: [20, 27, 28],
  reefRange: [3, 21],
  homeRadius: 1.26,
  cruiseSpeed: 0.149,
  stroke: [0.099, 0.648],
});
