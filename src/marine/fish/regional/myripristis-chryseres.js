import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 24. See docs/regional-fishes.md.
export default regionalFish({
  name: "Yellowfin soldierfish",
  scientificName: "Myripristis chryseres",
  shape: "soldier",
  proportions: [1.03, 1.055],
  body: "#ce4739",
  accent: "#f1c528",
  mark: "rim",
  length: 0.18,
  count: 6,
  sites: [0, 2, 20, 27],
  reefRange: [9, 29],
  homeRadius: 2.72,
  cruiseSpeed: 0.228,
  stroke: [0.112, 0.735],
});
