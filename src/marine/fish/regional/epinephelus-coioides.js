import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Orange-spotted grouper",
  scientificName: "Epinephelus coioides",
  shape: "hind",
  proportions: [0.974, 0.955],
  body: "#918269",
  accent: "#e17831",
  mark: "spots",
  length: 0.49,
  count: 1,
  sites: [0, 20, 25],
  reefRange: [8, 26],
  homeRadius: 3.82,
  cruiseSpeed: 0.474,
  stroke: [0.113, 0.528],
});
