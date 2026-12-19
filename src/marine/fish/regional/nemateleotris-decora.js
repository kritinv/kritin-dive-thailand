import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Purple firefish",
  scientificName: "Nemateleotris decora",
  shape: "dart",
  proportions: [1.006, 0.968],
  body: "#f5ead8",
  accent: "#855daa",
  mark: "tail",
  length: 0.07,
  count: 3,
  sites: [2, 8, 27],
  reefRange: [3, 18],
  homeRadius: 1.58,
  cruiseSpeed: 0.114,
  stroke: [0.08, 0.684],
});
