import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Black dotted sandperch",
  scientificName: "Parapercis millepunctata",
  shape: "goby",
  proportions: [1.077, 0.942],
  body: "#c8d6d6",
  accent: "#835439",
  mark: "dots",
  length: 0.13,
  count: 1,
  sites: [21, 22, 23],
  reefRange: [3, 17],
  homeRadius: 0.76,
  cruiseSpeed: 0.118,
  stroke: [0.075, 0.454],
});
