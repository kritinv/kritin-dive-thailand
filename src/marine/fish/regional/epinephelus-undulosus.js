import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Wavy-lined grouper",
  scientificName: "Epinephelus undulosus",
  shape: "hind",
  proportions: [0.927, 1.054],
  body: "#918269",
  accent: "#835439",
  mark: "lines",
  length: 0.36,
  count: 1,
  sites: [1, 4, 26],
  reefRange: [6, 33],
  homeRadius: 3.54,
  cruiseSpeed: 0.317,
  stroke: [0.092, 0.73],
});
