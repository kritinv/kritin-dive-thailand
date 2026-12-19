import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 31. See docs/regional-fishes.md.
export default regionalFish({
  name: "Slender silverbiddy",
  scientificName: "Gerres oblongus",
  shape: "bream",
  proportions: [0.925, 0.997],
  body: "#918269",
  accent: "#c8d6d6",
  mark: "plain",
  length: 0.18,
  count: 7,
  sites: [3, 4, 8, 28],
  reefRange: [3, 27],
  homeRadius: 2.66,
  cruiseSpeed: 0.241,
  stroke: [0.067, 0.428],
});
