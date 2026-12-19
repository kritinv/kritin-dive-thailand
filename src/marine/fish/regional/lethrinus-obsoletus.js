import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 32. See docs/regional-fishes.md.
export default regionalFish({
  name: "Orange-striped emperor",
  scientificName: "Lethrinus obsoletus",
  shape: "bream",
  proportions: [1.059, 0.953],
  body: "#918269",
  accent: "#835439",
  mark: "bars5",
  length: 0.22,
  count: 2,
  sites: [1, 22, 27],
  reefRange: [3, 27],
  homeRadius: 2.61,
  cruiseSpeed: 0.299,
  stroke: [0.104, 0.567],
});
