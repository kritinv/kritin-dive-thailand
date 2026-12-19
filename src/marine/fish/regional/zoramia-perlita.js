import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/regional-fishes.md.
export default regionalFish({
  name: "Pearly cardinalfish",
  scientificName: "Zoramia perlita",
  shape: "cardinal",
  proportions: [0.994, 1.047],
  body: "#c8d6d6",
  accent: "#855daa",
  mark: "dots",
  length: 0.05,
  count: 8,
  sites: [1, 2, 3, 25],
  reefRange: [8, 32],
  homeRadius: 2.77,
  cruiseSpeed: 0.121,
  stroke: [0.112, 0.712],
});
