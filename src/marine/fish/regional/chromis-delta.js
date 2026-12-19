import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 33. See docs/regional-fishes.md.
export default regionalFish({
  name: "Deepreef chromis",
  scientificName: "Chromis delta",
  shape: "damsel",
  proportions: [0.965, 0.985],
  body: "#c8d6d6",
  accent: "#f5ead8",
  mark: "tail",
  length: 0.06,
  count: 7,
  sites: [2, 5, 20, 23],
  reefRange: [3, 27],
  homeRadius: 2.41,
  cruiseSpeed: 0.124,
  stroke: [0.102, 0.704],
});
