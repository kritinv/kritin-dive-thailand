import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Blacksaddled coralgrouper",
  scientificName: "Plectropomus laevis",
  shape: "hind",
  proportions: [0.978, 0.9],
  body: "#c8d6d6",
  accent: "#222630",
  mark: "bars5",
  length: 0.61,
  count: 1,
  sites: [5, 9, 24],
  reefRange: [7, 29],
  homeRadius: 3.32,
  cruiseSpeed: 0.578,
  stroke: [0.072, 0.671],
});
