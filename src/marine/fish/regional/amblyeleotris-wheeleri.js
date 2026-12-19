import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 37. See docs/regional-fishes.md.
export default regionalFish({
  name: "Wheelers shrimpgoby",
  scientificName: "Amblyeleotris wheeleri",
  shape: "goby",
  proportions: [1.002, 0.919],
  body: "#f5ead8",
  accent: "#ce4739",
  mark: "bars6",
  length: 0.08,
  count: 1,
  sites: [3, 8, 22],
  reefRange: [3, 18],
  homeRadius: 0.61,
  cruiseSpeed: 0.087,
  stroke: [0.107, 0.462],
});
