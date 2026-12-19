import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 37. See docs/regional-fishes.md.
export default regionalFish({
  name: "Pinkbar goby",
  scientificName: "Amblyeleotris aurora",
  shape: "goby",
  proportions: [1.004, 0.912],
  body: "#f5ead8",
  accent: "#e17831",
  mark: "bars5",
  length: 0.08,
  count: 1,
  sites: [20, 25, 27],
  reefRange: [3, 17],
  homeRadius: 0.76,
  cruiseSpeed: 0.093,
  stroke: [0.071, 0.508],
});
