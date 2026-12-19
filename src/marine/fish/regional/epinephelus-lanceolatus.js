import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Giant grouper",
  scientificName: "Epinephelus lanceolatus",
  shape: "hind",
  proportions: [0.94, 1.064],
  body: "#835439",
  accent: "#918269",
  mark: "cloud",
  length: 1.19,
  count: 1,
  sites: [1, 23, 27],
  reefRange: [6, 33],
  homeRadius: 4.76,
  cruiseSpeed: 0.762,
  stroke: [0.086, 0.526],
});
