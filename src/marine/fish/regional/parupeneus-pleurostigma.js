import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 32. See docs/regional-fishes.md.
export default regionalFish({
  name: "Sidespot goatfish",
  scientificName: "Parupeneus pleurostigma",
  shape: "goat",
  proportions: [1.075, 1.083],
  body: "#c8d6d6",
  accent: "#222630",
  mark: "spot",
  length: 0.22,
  count: 2,
  sites: [4, 8, 28],
  reefRange: [3, 27],
  homeRadius: 3.05,
  cruiseSpeed: 0.241,
  stroke: [0.072, 0.731],
});
