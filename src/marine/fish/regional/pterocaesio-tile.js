import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 31. See docs/regional-fishes.md.
export default regionalFish({
  name: "Darkbanded fusilier",
  scientificName: "Pterocaesio tile",
  shape: "fusilier",
  proportions: [1.075, 0.917],
  body: "#28afbb",
  accent: "#2856a9",
  mark: "stripe",
  length: 0.19,
  count: 8,
  sites: [5, 8, 22, 28],
  reefRange: [3, 27],
  homeRadius: 3.09,
  cruiseSpeed: 0.24,
  stroke: [0.098, 0.679],
});
