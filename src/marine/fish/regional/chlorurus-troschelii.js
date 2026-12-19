import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Troschels parrotfish",
  scientificName: "Chlorurus troschelii",
  shape: "beaked",
  proportions: [0.998, 0.948],
  body: "#28afbb",
  accent: "#5a9969",
  mark: "bars5",
  length: 0.33,
  count: 3,
  sites: [1, 2, 25],
  reefRange: [3, 27],
  homeRadius: 3.51,
  cruiseSpeed: 0.382,
  stroke: [0.106, 0.683],
});
