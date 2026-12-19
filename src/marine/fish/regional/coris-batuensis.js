import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/regional-fishes.md.
export default regionalFish({
  name: "Batu coris",
  scientificName: "Coris batuensis",
  shape: "rounded",
  proportions: [0.941, 1.073],
  body: "#835439",
  accent: "#5a9969",
  mark: "bars5",
  length: 0.13,
  count: 1,
  sites: [2, 27, 29],
  reefRange: [3, 17],
  homeRadius: 1.4,
  cruiseSpeed: 0.134,
  stroke: [0.063, 0.404],
});
