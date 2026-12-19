import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 32. See docs/regional-fishes.md.
export default regionalFish({
  name: "Yellowstripe goatfish",
  scientificName: "Mulloidichthys flavolineatus",
  shape: "goat",
  proportions: [0.986, 1.088],
  body: "#c8d6d6",
  accent: "#f1c528",
  mark: "stripe",
  length: 0.23,
  count: 3,
  sites: [0, 2, 8],
  reefRange: [3, 27],
  homeRadius: 2.91,
  cruiseSpeed: 0.275,
  stroke: [0.087, 0.614],
});
