import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Flame anthias",
  scientificName: "Pseudanthias ignitus",
  shape: "anthias",
  proportions: [1.019, 0.926],
  body: "#e17831",
  accent: "#ce4739",
  mark: "rim",
  length: 0.07,
  count: 5,
  sites: [5, 23, 24, 28],
  reefRange: [7, 33],
  homeRadius: 2.84,
  cruiseSpeed: 0.155,
  stroke: [0.074, 0.71],
});
