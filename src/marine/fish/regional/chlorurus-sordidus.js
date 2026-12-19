import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Daisy parrotfish",
  scientificName: "Chlorurus sordidus",
  shape: "beaked",
  proportions: [0.973, 1.068],
  body: "#5a9969",
  accent: "#28afbb",
  mark: "dots",
  length: 0.28,
  count: 3,
  sites: [0, 22, 24, 38, 39],
  reefRange: [3, 27],
  homeRadius: 2.82,
  cruiseSpeed: 0.305,
  stroke: [0.097, 0.756],
});
