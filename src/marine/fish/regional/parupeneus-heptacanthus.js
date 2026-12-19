import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 32. See docs/regional-fishes.md.
export default regionalFish({
  name: "Cinnabar goatfish",
  scientificName: "Parupeneus heptacanthus",
  shape: "goat",
  proportions: [0.986, 0.973],
  body: "#f0848b",
  accent: "#ce4739",
  mark: "spot",
  length: 0.24,
  count: 3,
  sites: [21, 26, 29],
  reefRange: [3, 27],
  homeRadius: 2.82,
  cruiseSpeed: 0.302,
  stroke: [0.083, 0.756],
});
