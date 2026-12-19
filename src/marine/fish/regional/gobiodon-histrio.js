import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/regional-fishes.md.
export default regionalFish({
  name: "Broadbarred coral goby",
  scientificName: "Gobiodon histrio",
  shape: "goby",
  proportions: [0.922, 1.003],
  body: "#5a9969",
  accent: "#ce4739",
  mark: "stripes6",
  length: 0.04,
  count: 1,
  sites: [2, 8, 20, 21, 22, 27, 29],
  reefRange: [3, 17],
  homeRadius: 0.62,
  cruiseSpeed: 0.058,
  stroke: [0.077, 0.764],
});
