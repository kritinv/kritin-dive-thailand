import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 24. See docs/regional-fishes.md.
export default regionalFish({
  name: "Sabre squirrelfish",
  scientificName: "Sargocentron spiniferum",
  shape: "squirrel",
  proportions: [0.984, 1.047],
  body: "#ce4739",
  accent: "#c8d6d6",
  mark: "dots",
  length: 0.29,
  count: 1,
  sites: [0, 20, 27],
  reefRange: [7, 32],
  homeRadius: 2.93,
  cruiseSpeed: 0.306,
  stroke: [0.071, 0.584],
});
