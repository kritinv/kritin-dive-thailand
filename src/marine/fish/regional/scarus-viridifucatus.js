import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Roundhead parrotfish",
  scientificName: "Scarus viridifucatus",
  shape: "beaked",
  proportions: [1.012, 1.03],
  body: "#5a9969",
  accent: "#28afbb",
  mark: "stripe",
  length: 0.31,
  count: 3,
  sites: [25, 26, 27],
  reefRange: [3, 27],
  homeRadius: 3.14,
  cruiseSpeed: 0.319,
  stroke: [0.068, 0.397],
});
