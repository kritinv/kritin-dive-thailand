import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 31. See docs/regional-fishes.md.
export default regionalFish({
  name: "Barred large-eye bream",
  scientificName: "Gymnocranius griseus",
  shape: "bream",
  proportions: [0.994, 0.96],
  body: "#c8d6d6",
  accent: "#485363",
  mark: "bars6",
  length: 0.29,
  count: 2,
  sites: [5, 8, 28],
  reefRange: [3, 27],
  homeRadius: 3.35,
  cruiseSpeed: 0.268,
  stroke: [0.089, 0.731],
});
