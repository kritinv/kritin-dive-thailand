import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 33. See docs/regional-fishes.md.
export default regionalFish({
  name: "Scaly chromis",
  scientificName: "Chromis lepidolepis",
  shape: "damsel",
  proportions: [0.988, 0.988],
  body: "#c8d6d6",
  accent: "#835439",
  mark: "dots",
  length: 0.07,
  count: 10,
  sites: [1, 24, 25, 26],
  reefRange: [3, 27],
  homeRadius: 2.76,
  cruiseSpeed: 0.125,
  stroke: [0.075, 0.455],
});
