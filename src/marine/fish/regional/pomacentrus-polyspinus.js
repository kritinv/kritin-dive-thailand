import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/regional-fishes.md.
export default regionalFish({
  name: "Manyspined damsel",
  scientificName: "Pomacentrus polyspinus",
  shape: "damsel",
  proportions: [0.926, 1.004],
  body: "#485363",
  accent: "#222630",
  mark: "spots",
  length: 0.08,
  count: 2,
  sites: [3, 27, 29],
  reefRange: [3, 27],
  homeRadius: 2.53,
  cruiseSpeed: 0.16,
  stroke: [0.079, 0.558],
});
