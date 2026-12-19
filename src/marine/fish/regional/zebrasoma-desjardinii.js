import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Indian sailfin tang",
  scientificName: "Zebrasoma desjardinii",
  shape: "tang",
  proportions: [0.995, 1.027],
  body: "#835439",
  accent: "#222630",
  mark: "bars7",
  length: 0.24,
  count: 3,
  sites: [3, 4, 24],
  reefRange: [3, 27],
  homeRadius: 2.95,
  cruiseSpeed: 0.277,
  stroke: [0.065, 0.771],
});
