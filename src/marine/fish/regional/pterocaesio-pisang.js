import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 30. See docs/regional-fishes.md.
export default regionalFish({
  name: "Banana fusilier",
  scientificName: "Pterocaesio pisang",
  shape: "fusilier",
  proportions: [0.988, 1.036],
  body: "#ce4739",
  accent: "#f0848b",
  mark: "stripe",
  length: 0.16,
  count: 6,
  sites: [2, 5, 20, 25],
  reefRange: [3, 27],
  homeRadius: 3.05,
  cruiseSpeed: 0.179,
  stroke: [0.068, 0.614],
});
