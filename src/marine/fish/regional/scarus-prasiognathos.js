import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Singapore parrotfish",
  scientificName: "Scarus prasiognathos",
  shape: "beaked",
  proportions: [0.994, 1.018],
  body: "#5a9969",
  accent: "#28afbb",
  mark: "face",
  length: 0.35,
  count: 2,
  sites: [5, 8, 15, 18, 19, 21, 38, 39],
  reefRange: [3, 27],
  homeRadius: 3.46,
  cruiseSpeed: 0.368,
  stroke: [0.084, 0.747],
});
