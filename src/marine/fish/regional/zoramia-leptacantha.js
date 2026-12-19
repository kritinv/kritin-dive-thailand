import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/regional-fishes.md.
export default regionalFish({
  name: "Threadfin cardinalfish",
  scientificName: "Zoramia leptacantha",
  shape: "cardinal",
  proportions: [1.024, 1.069],
  body: "#c8d6d6",
  accent: "#28afbb",
  mark: "lines",
  length: 0.05,
  count: 7,
  sites: [0, 8, 9, 27],
  reefRange: [10, 26],
  homeRadius: 2.81,
  cruiseSpeed: 0.112,
  stroke: [0.064, 0.709],
});
