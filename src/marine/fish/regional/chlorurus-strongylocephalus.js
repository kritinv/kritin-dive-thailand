import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Steephead parrotfish",
  scientificName: "Chlorurus strongylocephalus",
  shape: "beaked",
  proportions: [1.022, 1.037],
  body: "#5a9969",
  accent: "#f0848b",
  mark: "face",
  length: 0.39,
  count: 2,
  sites: [3, 23, 26],
  reefRange: [3, 27],
  homeRadius: 3.22,
  cruiseSpeed: 0.345,
  stroke: [0.112, 0.776],
});
