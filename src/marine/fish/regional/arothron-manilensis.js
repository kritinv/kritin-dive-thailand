import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 43. See docs/regional-fishes.md.
export default regionalFish({
  name: "Narrowlined puffer",
  scientificName: "Arothron manilensis",
  shape: "puffer",
  proportions: [0.955, 1.072],
  body: "#c8d6d6",
  accent: "#835439",
  mark: "stripes6",
  length: 0.2,
  count: 1,
  sites: [20, 24, 26],
  reefRange: [3, 27],
  homeRadius: 2.71,
  cruiseSpeed: 0.205,
  stroke: [0.073, 0.609],
});
