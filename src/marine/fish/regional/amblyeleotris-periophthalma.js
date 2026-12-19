import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 37. See docs/regional-fishes.md.
export default regionalFish({
  name: "Exclamation shrimpgoby",
  scientificName: "Amblyeleotris periophthalma",
  shape: "goby",
  proportions: [1.005, 1.031],
  body: "#f5ead8",
  accent: "#835439",
  mark: "bars5",
  length: 0.08,
  count: 1,
  sites: [2, 3, 6, 17, 18, 21],
  reefRange: [3, 17],
  homeRadius: 0.76,
  cruiseSpeed: 0.077,
  stroke: [0.085, 0.429],
});
