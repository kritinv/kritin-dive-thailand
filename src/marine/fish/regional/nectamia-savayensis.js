import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/regional-fishes.md.
export default regionalFish({
  name: "Samoa cardinalfish",
  scientificName: "Nectamia savayensis",
  shape: "cardinal",
  proportions: [0.941, 0.988],
  body: "#c8d6d6",
  accent: "#485363",
  mark: "tail",
  length: 0.08,
  count: 10,
  sites: [0, 1, 3, 25],
  reefRange: [10, 26],
  homeRadius: 2.81,
  cruiseSpeed: 0.178,
  stroke: [0.062, 0.566],
});
