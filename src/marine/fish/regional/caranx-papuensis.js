import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/regional-fishes.md.
export default regionalFish({
  name: "Brassy trevally",
  scientificName: "Caranx papuensis",
  shape: "jack",
  proportions: [0.941, 1.002],
  body: "#c8d6d6",
  accent: "#f1c528",
  mark: "spots",
  length: 0.41,
  count: 7,
  sites: [1, 2, 8, 25],
  reefRange: [9, 33],
  homeRadius: 6.34,
  cruiseSpeed: 0.676,
  stroke: [0.093, 0.612],
});
