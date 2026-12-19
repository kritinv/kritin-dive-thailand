import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Zebra dartfish",
  scientificName: "Ptereleotris zebra",
  shape: "dart",
  proportions: [1.08, 1.051],
  body: "#28afbb",
  accent: "#ce4739",
  mark: "bars9",
  length: 0.1,
  count: 2,
  sites: [8, 28, 29],
  reefRange: [3, 18],
  homeRadius: 1.37,
  cruiseSpeed: 0.137,
  stroke: [0.097, 0.551],
});
