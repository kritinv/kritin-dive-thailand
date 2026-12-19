import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 30. See docs/regional-fishes.md.
export default regionalFish({
  name: "Crimson snapper",
  scientificName: "Lutjanus erythropterus",
  shape: "snapper",
  proportions: [0.975, 1.002],
  body: "#f0848b",
  accent: "#ce4739",
  mark: "plain",
  length: 0.32,
  count: 3,
  sites: [20, 23, 27],
  reefRange: [3, 27],
  homeRadius: 2.81,
  cruiseSpeed: 0.349,
  stroke: [0.062, 0.418],
});
