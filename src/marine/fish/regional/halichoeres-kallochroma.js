import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/regional-fishes.md.
export default regionalFish({
  name: "Pinkbanded wrasse",
  scientificName: "Halichoeres kallochroma",
  shape: "rounded",
  proportions: [0.929, 1.046],
  body: "#5a9969",
  accent: "#e17831",
  mark: "stripe",
  length: 0.12,
  count: 1,
  sites: [5, 8, 21],
  reefRange: [3, 22],
  homeRadius: 1.56,
  cruiseSpeed: 0.108,
  stroke: [0.075, 0.672],
});
