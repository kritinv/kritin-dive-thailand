import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Darkfin hind",
  scientificName: "Cephalopholis urodeta",
  shape: "hind",
  proportions: [0.931, 1.062],
  body: "#ce4739",
  accent: "#e17831",
  mark: "fork",
  length: 0.21,
  count: 1,
  sites: [0, 24, 26],
  reefRange: [7, 26],
  homeRadius: 2.75,
  cruiseSpeed: 0.285,
  stroke: [0.1, 0.528],
});
