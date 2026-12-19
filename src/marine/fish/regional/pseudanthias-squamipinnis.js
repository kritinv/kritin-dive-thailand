import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Lyretail anthias",
  scientificName: "Pseudanthias squamipinnis",
  shape: "anthias",
  proportions: [1.081, 1.011],
  body: "#e17831",
  accent: "#f0848b",
  mark: "dots",
  length: 0.1,
  count: 8,
  sites: [9, 23, 24, 26],
  reefRange: [10, 31],
  homeRadius: 2.98,
  cruiseSpeed: 0.195,
  stroke: [0.098, 0.51],
});
