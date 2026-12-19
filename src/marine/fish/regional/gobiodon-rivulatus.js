import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/regional-fishes.md.
export default regionalFish({
  name: "Rippled coral goby",
  scientificName: "Gobiodon rivulatus",
  shape: "goby",
  proportions: [1.092, 0.98],
  body: "#5a9969",
  accent: "#ce4739",
  mark: "lines",
  length: 0.04,
  count: 1,
  sites: [2, 8, 20, 21, 22, 27, 29],
  reefRange: [3, 17],
  homeRadius: 0.74,
  cruiseSpeed: 0.062,
  stroke: [0.106, 0.468],
});
