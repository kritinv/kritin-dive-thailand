import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 32. See docs/regional-fishes.md.
export default regionalFish({
  name: "Blue sea chub",
  scientificName: "Kyphosus cinerascens",
  shape: "grunt",
  proportions: [0.964, 0.949],
  body: "#c8d6d6",
  accent: "#485363",
  mark: "stripes8",
  length: 0.31,
  count: 2,
  sites: [4, 6, 15, 18, 21, 25, 38, 39],
  reefRange: [3, 27],
  homeRadius: 3.19,
  cruiseSpeed: 0.305,
  stroke: [0.063, 0.769],
});
