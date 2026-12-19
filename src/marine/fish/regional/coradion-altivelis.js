import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 33. See docs/regional-fishes.md.
export default regionalFish({
  name: "Highfin coralfish",
  scientificName: "Coradion altivelis",
  shape: "butterfly",
  proportions: [1.048, 0.959],
  body: "#f5ead8",
  accent: "#835439",
  mark: "bars3",
  length: 0.14,
  count: 3,
  sites: [26, 27, 28],
  reefRange: [3, 27],
  homeRadius: 3.05,
  cruiseSpeed: 0.22,
  stroke: [0.087, 0.46],
});
