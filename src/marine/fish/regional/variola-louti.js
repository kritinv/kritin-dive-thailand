import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Yellow-edged lyretail",
  scientificName: "Variola louti",
  shape: "hind",
  proportions: [1.001, 1.085],
  body: "#ce4739",
  accent: "#f1c528",
  mark: "rim",
  length: 0.45,
  count: 1,
  sites: [9, 23, 24],
  reefRange: [6, 30],
  homeRadius: 3.32,
  cruiseSpeed: 0.363,
  stroke: [0.108, 0.653],
});
