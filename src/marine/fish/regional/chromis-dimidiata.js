import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 33. See docs/regional-fishes.md.
export default regionalFish({
  name: "Half and half chromis",
  scientificName: "Chromis dimidiata",
  shape: "damsel",
  proportions: [1.052, 1.057],
  body: "#222630",
  accent: "#f5ead8",
  mark: "tail",
  length: 0.08,
  count: 4,
  sites: [21, 22, 25, 29],
  reefRange: [3, 27],
  homeRadius: 2.87,
  cruiseSpeed: 0.164,
  stroke: [0.072, 0.433],
});
