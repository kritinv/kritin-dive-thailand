import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/regional-fishes.md.
export default regionalFish({
  name: "Herring scad",
  scientificName: "Alepes vari",
  shape: "jack",
  proportions: [0.999, 0.923],
  body: "#c8d6d6",
  accent: "#f1c528",
  mark: "tail",
  length: 0.24,
  count: 5,
  sites: [2, 5, 6, 8, 12, 13, 27],
  reefRange: [7, 31],
  homeRadius: 6.87,
  cruiseSpeed: 0.569,
  stroke: [0.086, 0.589],
});
