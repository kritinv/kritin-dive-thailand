import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 33. See docs/regional-fishes.md.
export default regionalFish({
  name: "Yellowfin chromis",
  scientificName: "Chromis flavipectoralis",
  shape: "damsel",
  proportions: [1.098, 0.977],
  body: "#c8d6d6",
  accent: "#f1c528",
  mark: "face",
  length: 0.07,
  count: 10,
  sites: [4, 8, 20, 24],
  reefRange: [3, 27],
  homeRadius: 2.57,
  cruiseSpeed: 0.123,
  stroke: [0.091, 0.432],
});
