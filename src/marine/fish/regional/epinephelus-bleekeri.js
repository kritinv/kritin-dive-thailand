import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Duskytail grouper",
  scientificName: "Epinephelus bleekeri",
  shape: "hind",
  proportions: [1.052, 0.992],
  body: "#c8d6d6",
  accent: "#e17831",
  mark: "dots",
  length: 0.38,
  count: 1,
  sites: [1, 23, 26],
  reefRange: [6, 28],
  homeRadius: 3.42,
  cruiseSpeed: 0.419,
  stroke: [0.065, 0.645],
});
