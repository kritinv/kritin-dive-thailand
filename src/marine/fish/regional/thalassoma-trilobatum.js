import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Christmas wrasse",
  scientificName: "Thalassoma trilobatum",
  shape: "forked",
  proportions: [0.926, 1.06],
  body: "#5a9969",
  accent: "#ce4739",
  mark: "lines",
  length: 0.21,
  count: 1,
  sites: [0, 20, 23],
  reefRange: [3, 27],
  homeRadius: 2.87,
  cruiseSpeed: 0.213,
  stroke: [0.071, 0.633],
});
