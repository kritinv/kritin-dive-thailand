import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/regional-fishes.md.
export default regionalFish({
  name: "African pompano",
  scientificName: "Alectis ciliaris",
  shape: "jack",
  proportions: [1.087, 0.913],
  body: "#c8d6d6",
  accent: "#918269",
  mark: "plain",
  length: 0.51,
  count: 7,
  sites: [4, 5, 9, 27],
  reefRange: [8, 31],
  homeRadius: 6.16,
  cruiseSpeed: 0.917,
  stroke: [0.085, 0.514],
});
