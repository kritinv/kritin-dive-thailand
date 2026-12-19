import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 32. See docs/regional-fishes.md.
export default regionalFish({
  name: "Longbarbel goatfish",
  scientificName: "Parupeneus macronema",
  shape: "goat",
  proportions: [1.017, 1.044],
  body: "#c8d6d6",
  accent: "#222630",
  mark: "stripe",
  length: 0.21,
  count: 3,
  sites: [1, 22, 23],
  reefRange: [3, 27],
  homeRadius: 2.93,
  cruiseSpeed: 0.282,
  stroke: [0.095, 0.664],
});
