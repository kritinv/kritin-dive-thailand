import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Blueface dottyback",
  scientificName: "Pseudochromis caudalis",
  shape: "basslet",
  proportions: [1.013, 1.009],
  body: "#835439",
  accent: "#f1c528",
  mark: "tail",
  length: 0.08,
  count: 1,
  sites: [8, 25, 28],
  reefRange: [3, 23],
  homeRadius: 1.31,
  cruiseSpeed: 0.091,
  stroke: [0.105, 0.71],
});
