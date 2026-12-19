import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 30. See docs/regional-fishes.md.
export default regionalFish({
  name: "Lunartail snapper",
  scientificName: "Lutjanus lunulatus",
  shape: "snapper",
  proportions: [0.985, 1.071],
  body: "#f1c528",
  accent: "#222630",
  mark: "tail",
  length: 0.21,
  count: 2,
  sites: [21, 22, 27],
  reefRange: [3, 27],
  homeRadius: 2.92,
  cruiseSpeed: 0.262,
  stroke: [0.08, 0.515],
});
