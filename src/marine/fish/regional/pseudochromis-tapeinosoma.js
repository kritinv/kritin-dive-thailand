import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Blackstriped dottyback",
  scientificName: "Pseudochromis tapeinosoma",
  shape: "basslet",
  proportions: [0.981, 0.938],
  body: "#c8d6d6",
  accent: "#222630",
  mark: "stripe",
  length: 0.06,
  count: 1,
  sites: [8, 23, 29],
  reefRange: [3, 23],
  homeRadius: 1.35,
  cruiseSpeed: 0.108,
  stroke: [0.088, 0.752],
});
