import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Latticed sandperch",
  scientificName: "Parapercis clathrata",
  shape: "goby",
  proportions: [0.956, 0.903],
  body: "#c8d6d6",
  accent: "#835439",
  mark: "bars7",
  length: 0.13,
  count: 1,
  sites: [5, 27, 29],
  reefRange: [3, 25],
  homeRadius: 0.71,
  cruiseSpeed: 0.088,
  stroke: [0.06, 0.629],
});
