import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/regional-fishes.md.
export default regionalFish({
  name: "Redspot coral goby",
  scientificName: "Gobiodon erythrospilus",
  shape: "goby",
  proportions: [0.972, 0.937],
  body: "#5a9969",
  accent: "#ce4739",
  mark: "spots",
  length: 0.04,
  count: 1,
  sites: [2, 8, 20, 21, 22, 27, 29],
  reefRange: [3, 19],
  homeRadius: 0.75,
  cruiseSpeed: 0.053,
  stroke: [0.088, 0.428],
});
