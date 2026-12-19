import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 33. See docs/regional-fishes.md.
export default regionalFish({
  name: "Phantom bannerfish",
  scientificName: "Heniochus pleurotaenia",
  shape: "butterfly",
  proportions: [0.92, 0.994],
  body: "#835439",
  accent: "#222630",
  mark: "bars2",
  length: 0.16,
  count: 3,
  sites: [21, 23, 25],
  reefRange: [3, 27],
  homeRadius: 2.73,
  cruiseSpeed: 0.201,
  stroke: [0.069, 0.424],
});
