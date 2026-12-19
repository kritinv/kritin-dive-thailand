import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 37. See docs/regional-fishes.md.
export default regionalFish({
  name: "Giant shrimpgoby",
  scientificName: "Amblyeleotris fontanesii",
  shape: "goby",
  proportions: [0.974, 0.925],
  body: "#f5ead8",
  accent: "#835439",
  mark: "bars6",
  length: 0.1,
  count: 1,
  sites: [3, 8, 27],
  reefRange: [3, 24],
  homeRadius: 0.77,
  cruiseSpeed: 0.108,
  stroke: [0.074, 0.481],
});
