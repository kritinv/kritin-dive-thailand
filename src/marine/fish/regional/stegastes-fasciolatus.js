import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/regional-fishes.md.
export default regionalFish({
  name: "Pacific gregory",
  scientificName: "Stegastes fasciolatus",
  shape: "damsel",
  proportions: [0.957, 1.068],
  body: "#835439",
  accent: "#485363",
  mark: "bars6",
  length: 0.1,
  count: 3,
  sites: [1, 4, 6, 12, 15, 24],
  reefRange: [3, 27],
  homeRadius: 2.9,
  cruiseSpeed: 0.16,
  stroke: [0.073, 0.431],
});
