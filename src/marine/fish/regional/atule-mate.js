import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/regional-fishes.md.
export default regionalFish({
  name: "Yellowtail scad",
  scientificName: "Atule mate",
  shape: "jack",
  proportions: [1.024, 0.994],
  body: "#c8d6d6",
  accent: "#f1c528",
  mark: "bars7",
  length: 0.19,
  count: 9,
  sites: [1, 4, 6, 16, 17, 25, 28],
  reefRange: [9, 28],
  homeRadius: 6.12,
  cruiseSpeed: 0.614,
  stroke: [0.1, 0.445],
});
