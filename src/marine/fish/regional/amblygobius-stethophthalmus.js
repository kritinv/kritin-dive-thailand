import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 37. See docs/regional-fishes.md.
export default regionalFish({
  name: "Freckled goby",
  scientificName: "Amblygobius stethophthalmus",
  shape: "goby",
  proportions: [1.097, 1.052],
  body: "#c8d6d6",
  accent: "#835439",
  mark: "spots",
  length: 0.08,
  count: 1,
  sites: [5, 25, 27],
  reefRange: [3, 17],
  homeRadius: 0.65,
  cruiseSpeed: 0.078,
  stroke: [0.102, 0.397],
});
