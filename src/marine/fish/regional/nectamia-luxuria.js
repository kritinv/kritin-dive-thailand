import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/regional-fishes.md.
export default regionalFish({
  name: "Luxury cardinalfish",
  scientificName: "Nectamia luxuria",
  shape: "cardinal",
  proportions: [1.096, 1.009],
  body: "#c8d6d6",
  accent: "#485363",
  mark: "bar",
  length: 0.09,
  count: 5,
  sites: [1, 4, 20, 24],
  reefRange: [7, 28],
  homeRadius: 2.66,
  cruiseSpeed: 0.195,
  stroke: [0.109, 0.613],
});
