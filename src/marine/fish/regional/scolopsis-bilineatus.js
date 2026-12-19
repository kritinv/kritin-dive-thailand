import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 31. See docs/regional-fishes.md.
export default regionalFish({
  name: "Two-lined monocle bream",
  scientificName: "Scolopsis bilineatus",
  shape: "bream",
  proportions: [0.974, 0.959],
  body: "#f5ead8",
  accent: "#222630",
  mark: "saddle",
  length: 0.19,
  count: 3,
  sites: [5, 6, 13, 16, 20, 27, 38, 39],
  reefRange: [3, 27],
  homeRadius: 2.9,
  cruiseSpeed: 0.235,
  stroke: [0.105, 0.657],
});
