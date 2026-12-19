import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/regional-fishes.md.
export default regionalFish({
  name: "Slender cardinalfish",
  scientificName: "Rhabdamia gracilis",
  shape: "cardinal",
  proportions: [0.978, 1.088],
  body: "#c8d6d6",
  accent: "#ce4739",
  mark: "plain",
  length: 0.05,
  count: 8,
  sites: [0, 4, 8, 24],
  reefRange: [7, 28],
  homeRadius: 2.51,
  cruiseSpeed: 0.159,
  stroke: [0.096, 0.566],
});
