import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 31. See docs/regional-fishes.md.
export default regionalFish({
  name: "Peters monocle bream",
  scientificName: "Scolopsis affinis",
  shape: "bream",
  proportions: [1.017, 1.031],
  body: "#c8d6d6",
  accent: "#f1c528",
  mark: "stripe",
  length: 0.17,
  count: 3,
  sites: [25, 28, 29, 38, 39],
  reefRange: [3, 27],
  homeRadius: 2.76,
  cruiseSpeed: 0.254,
  stroke: [0.068, 0.486],
});
