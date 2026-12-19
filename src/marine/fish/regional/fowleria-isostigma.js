import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/regional-fishes.md.
export default regionalFish({
  name: "Spotnape cardinalfish",
  scientificName: "Fowleria isostigma",
  shape: "cardinal",
  proportions: [0.972, 0.995],
  body: "#918269",
  accent: "#835439",
  mark: "dots",
  length: 0.07,
  count: 7,
  sites: [0, 3, 9, 24],
  reefRange: [7, 30],
  homeRadius: 2.33,
  cruiseSpeed: 0.147,
  stroke: [0.067, 0.541],
});
