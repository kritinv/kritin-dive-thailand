import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Longspine grouper",
  scientificName: "Epinephelus longispinis",
  shape: "hind",
  proportions: [0.941, 1.004],
  body: "#918269",
  accent: "#ce4739",
  mark: "dots",
  length: 0.29,
  count: 1,
  sites: [2, 8, 24],
  reefRange: [7, 29],
  homeRadius: 2.87,
  cruiseSpeed: 0.325,
  stroke: [0.07, 0.763],
});
