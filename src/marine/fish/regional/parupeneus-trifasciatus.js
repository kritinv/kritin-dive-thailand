import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 32. See docs/regional-fishes.md.
export default regionalFish({
  name: "Doublebar goatfish",
  scientificName: "Parupeneus trifasciatus",
  shape: "goat",
  proportions: [1.085, 0.997],
  body: "#918269",
  accent: "#835439",
  mark: "bars3",
  length: 0.26,
  count: 3,
  sites: [1, 5, 20],
  reefRange: [3, 27],
  homeRadius: 2.92,
  cruiseSpeed: 0.24,
  stroke: [0.079, 0.663],
});
