import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Monofin dartfish",
  scientificName: "Ptereleotris monoptera",
  shape: "dart",
  proportions: [1.1, 0.976],
  body: "#c8d6d6",
  accent: "#28afbb",
  mark: "rim",
  length: 0.09,
  count: 3,
  sites: [8, 23, 27],
  reefRange: [3, 25],
  homeRadius: 1.54,
  cruiseSpeed: 0.133,
  stroke: [0.081, 0.438],
});
