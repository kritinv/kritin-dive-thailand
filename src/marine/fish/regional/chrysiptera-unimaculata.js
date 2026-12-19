import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/regional-fishes.md.
export default regionalFish({
  name: "Onespot demoiselle",
  scientificName: "Chrysiptera unimaculata",
  shape: "damsel",
  proportions: [1.064, 1.084],
  body: "#835439",
  accent: "#485363",
  mark: "spot",
  length: 0.07,
  count: 3,
  sites: [0, 8, 14, 16, 17, 20],
  reefRange: [3, 27],
  homeRadius: 2.57,
  cruiseSpeed: 0.134,
  stroke: [0.112, 0.723],
});
