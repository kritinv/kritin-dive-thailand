import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 31. See docs/regional-fishes.md.
export default regionalFish({
  name: "Pink ear emperor",
  scientificName: "Lethrinus lentjan",
  shape: "bream",
  proportions: [0.933, 1.079],
  body: "#c8d6d6",
  accent: "#ce4739",
  mark: "collar",
  length: 0.29,
  count: 3,
  sites: [0, 13, 14, 15, 22, 29],
  reefRange: [3, 27],
  homeRadius: 2.88,
  cruiseSpeed: 0.318,
  stroke: [0.074, 0.643],
});
