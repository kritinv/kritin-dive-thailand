import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Goldribbon wrasse",
  scientificName: "Leptojulis chrysotaenia",
  shape: "rounded",
  proportions: [1.023, 0.909],
  body: "#c8d6d6",
  accent: "#f1c528",
  mark: "stripe",
  length: 0.1,
  count: 1,
  sites: [2, 25, 29],
  reefRange: [3, 24],
  homeRadius: 1.56,
  cruiseSpeed: 0.121,
  stroke: [0.067, 0.693],
});
