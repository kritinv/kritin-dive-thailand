import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Bicolor cleaner wrasse",
  scientificName: "Labroides bicolor",
  shape: "rounded",
  proportions: [1.053, 1.035],
  body: "#485363",
  accent: "#f1c528",
  mark: "tail",
  length: 0.1,
  count: 1,
  sites: [2, 20, 23],
  reefRange: [3, 19],
  homeRadius: 1.34,
  cruiseSpeed: 0.108,
  stroke: [0.094, 0.633],
});
