import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/regional-fishes.md.
export default regionalFish({
  name: "Coastal trevally",
  scientificName: "Carangoides caeruleopinnatus",
  shape: "jack",
  proportions: [0.964, 1.049],
  body: "#c8d6d6",
  accent: "#f1c528",
  mark: "dots",
  length: 0.38,
  count: 5,
  sites: [5, 8, 9, 20],
  reefRange: [8, 28],
  homeRadius: 7.48,
  cruiseSpeed: 0.668,
  stroke: [0.087, 0.684],
});
