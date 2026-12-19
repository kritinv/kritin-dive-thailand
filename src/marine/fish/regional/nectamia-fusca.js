import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/regional-fishes.md.
export default regionalFish({
  name: "Ghost cardinalfish",
  scientificName: "Nectamia fusca",
  shape: "cardinal",
  proportions: [1.02, 0.935],
  body: "#c8d6d6",
  accent: "#485363",
  mark: "bars3",
  length: 0.08,
  count: 4,
  sites: [0, 3, 20, 27, 38, 39],
  reefRange: [9, 25],
  homeRadius: 2.38,
  cruiseSpeed: 0.182,
  stroke: [0.093, 0.429],
});
