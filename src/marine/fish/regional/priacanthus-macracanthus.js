import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/regional-fishes.md.
export default regionalFish({
  name: "Red bigeye",
  scientificName: "Priacanthus macracanthus",
  shape: "soldier",
  proportions: [1.02, 0.938],
  body: "#ce4739",
  accent: "#f1c528",
  mark: "dots",
  length: 0.24,
  count: 9,
  sites: [4, 9, 24, 26],
  reefRange: [7, 25],
  homeRadius: 3.12,
  cruiseSpeed: 0.23,
  stroke: [0.099, 0.492],
});
