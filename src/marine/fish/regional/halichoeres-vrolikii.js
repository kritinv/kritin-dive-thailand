import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Vrolics wrasse",
  scientificName: "Halichoeres vrolikii",
  shape: "rounded",
  proportions: [0.949, 1.036],
  body: "#5a9969",
  accent: "#28afbb",
  mark: "bars7",
  length: 0.12,
  count: 1,
  sites: [2, 25, 27, 38, 39],
  reefRange: [3, 22],
  homeRadius: 1.34,
  cruiseSpeed: 0.129,
  stroke: [0.087, 0.56],
});
