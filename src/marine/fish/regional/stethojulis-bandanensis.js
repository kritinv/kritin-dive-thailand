import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Red shoulder wrasse",
  scientificName: "Stethojulis bandanensis",
  shape: "rounded",
  proportions: [1.018, 1.05],
  body: "#5a9969",
  accent: "#28afbb",
  mark: "stripes4",
  length: 0.11,
  count: 1,
  sites: [21, 23, 29, 38, 39],
  reefRange: [3, 23],
  homeRadius: 1.49,
  cruiseSpeed: 0.138,
  stroke: [0.07, 0.634],
});
