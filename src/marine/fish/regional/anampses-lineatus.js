import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/regional-fishes.md.
export default regionalFish({
  name: "Lined tamarin",
  scientificName: "Anampses lineatus",
  shape: "rounded",
  proportions: [1.074, 0.912],
  body: "#835439",
  accent: "#485363",
  mark: "lines",
  length: 0.16,
  count: 1,
  sites: [5, 23, 27],
  reefRange: [3, 21],
  homeRadius: 1.44,
  cruiseSpeed: 0.177,
  stroke: [0.1, 0.49],
});
