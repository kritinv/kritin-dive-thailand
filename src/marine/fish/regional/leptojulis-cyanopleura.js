import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Bluehead wrasse",
  scientificName: "Leptojulis cyanopleura",
  shape: "rounded",
  proportions: [0.945, 0.938],
  body: "#28afbb",
  accent: "#2856a9",
  mark: "stripe",
  length: 0.11,
  count: 1,
  sites: [23, 27, 29, 38, 39],
  reefRange: [3, 22],
  homeRadius: 1.3,
  cruiseSpeed: 0.131,
  stroke: [0.093, 0.433],
});
