import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 30. See docs/regional-fishes.md.
export default regionalFish({
  name: "Darkstripe snapper",
  scientificName: "Lutjanus lemniscatus",
  shape: "snapper",
  proportions: [1.077, 0.951],
  body: "#c8d6d6",
  accent: "#ce4739",
  mark: "stripe",
  length: 0.32,
  count: 3,
  sites: [2, 22, 23],
  reefRange: [3, 27],
  homeRadius: 3.34,
  cruiseSpeed: 0.274,
  stroke: [0.112, 0.741],
});
