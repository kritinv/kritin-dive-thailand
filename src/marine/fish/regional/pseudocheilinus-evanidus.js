import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Disappearing wrasse",
  scientificName: "Pseudocheilinus evanidus",
  shape: "rounded",
  proportions: [0.975, 1.025],
  body: "#e17831",
  accent: "#ce4739",
  mark: "lines",
  length: 0.07,
  count: 1,
  sites: [23, 25, 28],
  reefRange: [3, 21],
  homeRadius: 1.37,
  cruiseSpeed: 0.084,
  stroke: [0.061, 0.458],
});
