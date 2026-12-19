import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/regional-fishes.md.
export default regionalFish({
  name: "Indian threadfish",
  scientificName: "Alectis indica",
  shape: "jack",
  proportions: [1.007, 0.964],
  body: "#c8d6d6",
  accent: "#835439",
  mark: "plain",
  length: 0.49,
  count: 8,
  sites: [4, 5, 24, 26],
  reefRange: [8, 26],
  homeRadius: 6.04,
  cruiseSpeed: 0.881,
  stroke: [0.065, 0.456],
});
