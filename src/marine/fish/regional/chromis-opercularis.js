import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 33. See docs/regional-fishes.md.
export default regionalFish({
  name: "Doublebar chromis",
  scientificName: "Chromis opercularis",
  shape: "damsel",
  proportions: [1.08, 0.957],
  body: "#f5ead8",
  accent: "#222630",
  mark: "bars3",
  length: 0.08,
  count: 4,
  sites: [3, 4, 20, 26],
  reefRange: [3, 27],
  homeRadius: 2.56,
  cruiseSpeed: 0.136,
  stroke: [0.114, 0.573],
});
