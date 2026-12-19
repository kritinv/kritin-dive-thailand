import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Spotted unicornfish",
  scientificName: "Naso brevirostris",
  shape: "tang",
  proportions: [0.947, 0.961],
  body: "#c8d6d6",
  accent: "#485363",
  mark: "dots",
  length: 0.38,
  count: 3,
  sites: [22, 26, 28],
  reefRange: [3, 27],
  homeRadius: 3.52,
  cruiseSpeed: 0.31,
  stroke: [0.088, 0.71],
});
