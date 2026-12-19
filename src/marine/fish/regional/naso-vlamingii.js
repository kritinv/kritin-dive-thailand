import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Bignose unicornfish",
  scientificName: "Naso vlamingii",
  shape: "tang",
  proportions: [1.084, 0.944],
  body: "#835439",
  accent: "#28afbb",
  mark: "dots",
  length: 0.39,
  count: 2,
  sites: [0, 4, 26],
  reefRange: [3, 27],
  homeRadius: 3.13,
  cruiseSpeed: 0.423,
  stroke: [0.059, 0.621],
});
