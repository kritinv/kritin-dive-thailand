import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 43. See docs/regional-fishes.md.
export default regionalFish({
  name: "Bluespotted puffer",
  scientificName: "Arothron caeruleopunctatus",
  shape: "puffer",
  proportions: [1.021, 0.94],
  body: "#835439",
  accent: "#28afbb",
  mark: "dots",
  length: 0.35,
  count: 1,
  sites: [3, 5, 25],
  reefRange: [3, 27],
  homeRadius: 3.1,
  cruiseSpeed: 0.321,
  stroke: [0.084, 0.55],
});
