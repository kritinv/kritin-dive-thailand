import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 43. See docs/regional-fishes.md.
export default regionalFish({
  name: "Bicolour toby",
  scientificName: "Canthigaster smithae",
  shape: "puffer",
  proportions: [1.029, 1.036],
  body: "#c8d6d6",
  accent: "#835439",
  mark: "dots",
  length: 0.11,
  count: 1,
  sites: [3, 4, 26],
  reefRange: [3, 27],
  homeRadius: 2.97,
  cruiseSpeed: 0.204,
  stroke: [0.072, 0.599],
});
