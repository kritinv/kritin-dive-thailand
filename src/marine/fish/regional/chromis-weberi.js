import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/regional-fishes.md.
export default regionalFish({
  name: "Weber chromis",
  scientificName: "Chromis weberi",
  shape: "damsel",
  proportions: [0.966, 1.021],
  body: "#835439",
  accent: "#485363",
  mark: "tail",
  length: 0.1,
  count: 10,
  sites: [1, 5, 20, 28],
  reefRange: [3, 27],
  homeRadius: 2.59,
  cruiseSpeed: 0.177,
  stroke: [0.104, 0.71],
});
