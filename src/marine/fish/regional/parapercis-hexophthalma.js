import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Speckled sandperch",
  scientificName: "Parapercis hexophthalma",
  shape: "goby",
  proportions: [1.03, 0.976],
  body: "#918269",
  accent: "#835439",
  mark: "bars6",
  length: 0.14,
  count: 1,
  sites: [22, 23, 27],
  reefRange: [3, 20],
  homeRadius: 0.64,
  cruiseSpeed: 0.105,
  stroke: [0.114, 0.546],
});
