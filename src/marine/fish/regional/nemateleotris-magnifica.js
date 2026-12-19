import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Fire goby",
  scientificName: "Nemateleotris magnifica",
  shape: "dart",
  proportions: [0.956, 1.022],
  body: "#f5ead8",
  accent: "#ce4739",
  mark: "tail",
  length: 0.07,
  count: 3,
  sites: [2, 25, 29],
  reefRange: [3, 18],
  homeRadius: 1.49,
  cruiseSpeed: 0.11,
  stroke: [0.075, 0.704],
});
