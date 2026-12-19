import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 30. See docs/regional-fishes.md.
export default regionalFish({
  name: "Midnight snapper",
  scientificName: "Macolor macularis",
  shape: "grunt",
  proportions: [1.079, 0.964],
  body: "#485363",
  accent: "#28afbb",
  mark: "dots",
  length: 0.39,
  count: 2,
  sites: [0, 4, 21],
  reefRange: [3, 27],
  homeRadius: 3.33,
  cruiseSpeed: 0.31,
  stroke: [0.101, 0.45],
});
