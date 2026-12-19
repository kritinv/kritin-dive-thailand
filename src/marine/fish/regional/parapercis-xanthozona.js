import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Yellowbar sandperch",
  scientificName: "Parapercis xanthozona",
  shape: "goby",
  proportions: [0.971, 0.921],
  body: "#f5ead8",
  accent: "#e17831",
  mark: "stripe",
  length: 0.13,
  count: 1,
  sites: [3, 8, 27],
  reefRange: [3, 19],
  homeRadius: 0.71,
  cruiseSpeed: 0.098,
  stroke: [0.084, 0.745],
});
