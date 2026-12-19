import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "African basslet",
  scientificName: "Liopropoma africanum",
  shape: "basslet",
  proportions: [1.096, 1.021],
  body: "#e17831",
  accent: "#f5ead8",
  mark: "stripe",
  length: 0.1,
  count: 1,
  sites: [2, 28, 29],
  reefRange: [3, 18],
  homeRadius: 1.34,
  cruiseSpeed: 0.113,
  stroke: [0.064, 0.445],
});
