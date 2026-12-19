import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 33. See docs/regional-fishes.md.
export default regionalFish({
  name: "Blueface angelfish",
  scientificName: "Pomacanthus xanthometopon",
  shape: "angel",
  proportions: [0.926, 1.007],
  body: "#2856a9",
  accent: "#f1c528",
  mark: "honey",
  length: 0.29,
  count: 2,
  sites: [2, 25, 28, 38, 39],
  reefRange: [3, 27],
  homeRadius: 3.48,
  cruiseSpeed: 0.306,
  stroke: [0.099, 0.391],
});
