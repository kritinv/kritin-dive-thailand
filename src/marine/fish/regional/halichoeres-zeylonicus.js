import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Goldstripe wrasse",
  scientificName: "Halichoeres zeylonicus",
  shape: "rounded",
  proportions: [0.929, 0.994],
  body: "#5a9969",
  accent: "#f1c528",
  mark: "stripe",
  length: 0.15,
  count: 1,
  sites: [8, 21, 29],
  reefRange: [3, 25],
  homeRadius: 1.27,
  cruiseSpeed: 0.133,
  stroke: [0.065, 0.723],
});
