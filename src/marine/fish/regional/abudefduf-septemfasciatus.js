import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 33. See docs/regional-fishes.md.
export default regionalFish({
  name: "Banded sergeant",
  scientificName: "Abudefduf septemfasciatus",
  shape: "damsel",
  proportions: [1.092, 1.0],
  body: "#918269",
  accent: "#222630",
  mark: "bars7",
  length: 0.14,
  count: 3,
  sites: [20, 26, 28],
  reefRange: [3, 27],
  homeRadius: 2.92,
  cruiseSpeed: 0.205,
  stroke: [0.087, 0.463],
});
