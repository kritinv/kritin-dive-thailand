import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 32. See docs/regional-fishes.md.
export default regionalFish({
  name: "Spangled emperor",
  scientificName: "Lethrinus nebulosus",
  shape: "bream",
  proportions: [0.927, 1.086],
  body: "#918269",
  accent: "#28afbb",
  mark: "dots",
  length: 0.38,
  count: 3,
  sites: [3, 15, 16, 17, 21, 25],
  reefRange: [3, 27],
  homeRadius: 3.65,
  cruiseSpeed: 0.39,
  stroke: [0.061, 0.532],
});
