import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 31. See docs/regional-fishes.md.
export default regionalFish({
  name: "Sky emperor",
  scientificName: "Lethrinus mahsena",
  shape: "bream",
  proportions: [0.981, 1.076],
  body: "#918269",
  accent: "#835439",
  mark: "cloud",
  length: 0.35,
  count: 2,
  sites: [5, 22, 24],
  reefRange: [3, 27],
  homeRadius: 3.14,
  cruiseSpeed: 0.34,
  stroke: [0.099, 0.739],
});
