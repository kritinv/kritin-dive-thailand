import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Two spot wrasse",
  scientificName: "Oxycheilinus bimaculatus",
  shape: "forked",
  proportions: [1.004, 0.909],
  body: "#5a9969",
  accent: "#28afbb",
  mark: "spots",
  length: 0.12,
  count: 1,
  sites: [2, 23, 27],
  reefRange: [3, 27],
  homeRadius: 2.89,
  cruiseSpeed: 0.218,
  stroke: [0.063, 0.558],
});
