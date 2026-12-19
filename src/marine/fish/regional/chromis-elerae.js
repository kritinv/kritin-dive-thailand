import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 33. See docs/regional-fishes.md.
export default regionalFish({
  name: "Twinspot chromis",
  scientificName: "Chromis elerae",
  shape: "damsel",
  proportions: [0.926, 0.939],
  body: "#28afbb",
  accent: "#c8d6d6",
  mark: "plain",
  length: 0.05,
  count: 5,
  sites: [1, 4, 21, 25],
  reefRange: [3, 27],
  homeRadius: 2.41,
  cruiseSpeed: 0.119,
  stroke: [0.084, 0.494],
});
