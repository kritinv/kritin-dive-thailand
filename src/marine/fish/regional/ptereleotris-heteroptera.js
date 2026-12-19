import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Spot-tail dartfish",
  scientificName: "Ptereleotris heteroptera",
  shape: "dart",
  proportions: [0.946, 1.013],
  body: "#c8d6d6",
  accent: "#28afbb",
  mark: "spot",
  length: 0.1,
  count: 3,
  sites: [8, 21, 22],
  reefRange: [3, 25],
  homeRadius: 1.28,
  cruiseSpeed: 0.098,
  stroke: [0.099, 0.526],
});
