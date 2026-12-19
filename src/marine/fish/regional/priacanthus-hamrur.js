import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/regional-fishes.md.
export default regionalFish({
  name: "Moontail bullseye",
  scientificName: "Priacanthus hamrur",
  shape: "soldier",
  proportions: [1.05, 0.934],
  body: "#ce4739",
  accent: "#f0848b",
  mark: "spots",
  length: 0.26,
  count: 5,
  sites: [3, 4, 5, 27, 38, 39],
  reefRange: [7, 29],
  homeRadius: 2.93,
  cruiseSpeed: 0.255,
  stroke: [0.07, 0.404],
});
