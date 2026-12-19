import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 31. See docs/regional-fishes.md.
export default regionalFish({
  name: "Whipfin silverbiddy",
  scientificName: "Gerres filamentosus",
  shape: "bream",
  proportions: [0.952, 0.926],
  body: "#c8d6d6",
  accent: "#485363",
  mark: "bars7",
  length: 0.17,
  count: 7,
  sites: [4, 5, 27, 29],
  reefRange: [3, 27],
  homeRadius: 3.1,
  cruiseSpeed: 0.195,
  stroke: [0.066, 0.537],
});
