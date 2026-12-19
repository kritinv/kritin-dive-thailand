import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 31. See docs/regional-fishes.md.
export default regionalFish({
  name: "Yellowtail emperor",
  scientificName: "Lethrinus crocineus",
  shape: "bream",
  proportions: [1.047, 0.997],
  body: "#ce4739",
  accent: "#f1c528",
  mark: "tail",
  length: 0.29,
  count: 2,
  sites: [4, 5, 8],
  reefRange: [3, 27],
  homeRadius: 2.74,
  cruiseSpeed: 0.264,
  stroke: [0.062, 0.477],
});
