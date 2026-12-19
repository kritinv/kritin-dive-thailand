import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/regional-fishes.md.
export default regionalFish({
  name: "Citron goby",
  scientificName: "Gobiodon citrinus",
  shape: "goby",
  proportions: [1.007, 0.928],
  body: "#f1c528",
  accent: "#28afbb",
  mark: "lines",
  length: 0.05,
  count: 1,
  sites: [2, 8, 20, 21, 22, 27, 29],
  reefRange: [3, 21],
  homeRadius: 0.68,
  cruiseSpeed: 0.067,
  stroke: [0.072, 0.539],
});
