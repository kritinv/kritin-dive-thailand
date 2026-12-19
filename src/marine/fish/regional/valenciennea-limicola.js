import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 39. See docs/regional-fishes.md.
export default regionalFish({
  name: "Mud sleeper goby",
  scientificName: "Valenciennea limicola",
  shape: "goby",
  proportions: [0.975, 1.081],
  body: "#c8d6d6",
  accent: "#f5ead8",
  mark: "stripes2",
  length: 0.11,
  count: 1,
  sites: [3, 8, 29],
  reefRange: [3, 20],
  homeRadius: 0.65,
  cruiseSpeed: 0.088,
  stroke: [0.109, 0.594],
});
