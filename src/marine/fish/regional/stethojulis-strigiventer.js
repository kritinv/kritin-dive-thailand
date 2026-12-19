import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Stripebelly wrasse",
  scientificName: "Stethojulis strigiventer",
  shape: "rounded",
  proportions: [1.069, 0.906],
  body: "#5a9969",
  accent: "#f1c528",
  mark: "stripes4",
  length: 0.1,
  count: 1,
  sites: [25, 27, 29],
  reefRange: [3, 20],
  homeRadius: 1.32,
  cruiseSpeed: 0.126,
  stroke: [0.104, 0.747],
});
