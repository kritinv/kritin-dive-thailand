import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 24. See docs/regional-fishes.md.
export default regionalFish({
  name: "Threespot squirrelfish",
  scientificName: "Sargocentron cornutum",
  shape: "squirrel",
  proportions: [0.996, 1.046],
  body: "#ce4739",
  accent: "#c8d6d6",
  mark: "stripes5",
  length: 0.17,
  count: 1,
  sites: [1, 23, 24],
  reefRange: [8, 26],
  homeRadius: 2.84,
  cruiseSpeed: 0.209,
  stroke: [0.093, 0.446],
});
