import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Andaman dottyback",
  scientificName: "Pseudochromis andamanensis",
  shape: "basslet",
  proportions: [1.059, 1.043],
  body: "#e17831",
  accent: "#835439",
  mark: "face",
  length: 0.07,
  count: 1,
  sites: [2, 8, 27],
  reefRange: [3, 17],
  homeRadius: 1.25,
  cruiseSpeed: 0.108,
  stroke: [0.061, 0.77],
});
