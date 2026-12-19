import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/regional-fishes.md.
export default regionalFish({
  name: "Western gregory",
  scientificName: "Stegastes obreptus",
  shape: "damsel",
  proportions: [1.096, 0.917],
  body: "#835439",
  accent: "#485363",
  mark: "rim",
  length: 0.11,
  count: 2,
  sites: [13, 15, 16, 21, 22, 29],
  reefRange: [3, 27],
  homeRadius: 2.48,
  cruiseSpeed: 0.202,
  stroke: [0.061, 0.535],
});
