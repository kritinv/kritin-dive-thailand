import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/regional-fishes.md.
export default regionalFish({
  name: "Variegated cardinalfish",
  scientificName: "Fowleria variegata",
  shape: "cardinal",
  proportions: [1.091, 1.065],
  body: "#918269",
  accent: "#835439",
  mark: "cloud",
  length: 0.07,
  count: 9,
  sites: [0, 1, 5, 26],
  reefRange: [7, 27],
  homeRadius: 2.84,
  cruiseSpeed: 0.174,
  stroke: [0.113, 0.409],
});
