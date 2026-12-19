import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 32. See docs/regional-fishes.md.
export default regionalFish({
  name: "Yellowlip emperor",
  scientificName: "Lethrinus xanthochilus",
  shape: "bream",
  proportions: [1.08, 1.032],
  body: "#c8d6d6",
  accent: "#f1c528",
  mark: "face",
  length: 0.39,
  count: 3,
  sites: [20, 25, 29],
  reefRange: [3, 27],
  homeRadius: 3.31,
  cruiseSpeed: 0.332,
  stroke: [0.066, 0.482],
});
