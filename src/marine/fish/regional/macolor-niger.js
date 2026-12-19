import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 30. See docs/regional-fishes.md.
export default regionalFish({
  name: "Black and white snapper",
  scientificName: "Macolor niger",
  shape: "grunt",
  proportions: [1.019, 1.023],
  body: "#485363",
  accent: "#222630",
  mark: "plain",
  length: 0.4,
  count: 3,
  sites: [0, 3, 4],
  reefRange: [3, 27],
  homeRadius: 3.57,
  cruiseSpeed: 0.401,
  stroke: [0.108, 0.666],
});
