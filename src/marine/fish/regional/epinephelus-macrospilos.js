import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Snubnose grouper",
  scientificName: "Epinephelus macrospilos",
  shape: "hind",
  proportions: [0.977, 0.992],
  body: "#c8d6d6",
  accent: "#835439",
  mark: "spots",
  length: 0.3,
  count: 1,
  sites: [0, 24, 28],
  reefRange: [6, 31],
  homeRadius: 2.83,
  cruiseSpeed: 0.331,
  stroke: [0.07, 0.746],
});
