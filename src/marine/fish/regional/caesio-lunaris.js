import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 30. See docs/regional-fishes.md.
export default regionalFish({
  name: "Lunar fusilier",
  scientificName: "Caesio lunaris",
  shape: "fusilier",
  proportions: [0.946, 1.048],
  body: "#2856a9",
  accent: "#485363",
  mark: "tail",
  length: 0.22,
  count: 9,
  sites: [1, 2, 25, 29],
  reefRange: [3, 27],
  homeRadius: 3.01,
  cruiseSpeed: 0.282,
  stroke: [0.095, 0.443],
});
