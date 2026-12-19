import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 24. See docs/regional-fishes.md.
export default regionalFish({
  name: "Shadowfin soldierfish",
  scientificName: "Myripristis adustus",
  shape: "soldier",
  proportions: [0.956, 0.909],
  body: "#ce4739",
  accent: "#835439",
  mark: "bars6",
  length: 0.21,
  count: 5,
  sites: [3, 8, 23, 26],
  reefRange: [8, 33],
  homeRadius: 2.88,
  cruiseSpeed: 0.281,
  stroke: [0.098, 0.533],
});
