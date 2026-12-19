import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/regional-fishes.md.
export default regionalFish({
  name: "Swallowtail cardinalfish",
  scientificName: "Rhabdamia cypselurus",
  shape: "cardinal",
  proportions: [1.076, 0.996],
  body: "#c8d6d6",
  accent: "#f1c528",
  mark: "tail",
  length: 0.06,
  count: 10,
  sites: [0, 4, 5, 24],
  reefRange: [9, 31],
  homeRadius: 2.78,
  cruiseSpeed: 0.166,
  stroke: [0.111, 0.773],
});
