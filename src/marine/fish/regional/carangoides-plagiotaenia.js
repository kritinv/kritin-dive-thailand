import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/regional-fishes.md.
export default regionalFish({
  name: "Barcheek trevally",
  scientificName: "Carangoides plagiotaenia",
  shape: "jack",
  proportions: [1.058, 1.061],
  body: "#c8d6d6",
  accent: "#222630",
  mark: "bar",
  length: 0.35,
  count: 7,
  sites: [0, 2, 20, 26],
  reefRange: [9, 26],
  homeRadius: 6.56,
  cruiseSpeed: 0.637,
  stroke: [0.113, 0.599],
});
