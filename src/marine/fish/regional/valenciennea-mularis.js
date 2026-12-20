import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 39. See docs/regional-fishes.md.
export default regionalFish({
  name: "Mural goby",
  scientificName: "Valenciennea muralis",
  shape: "goby",
  proportions: [1.012, 1.021],
  body: "#f5ead8",
  accent: "#e17831",
  mark: "dots",
  length: 0.14,
  count: 1,
  sites: [3, 20, 25],
  reefRange: [3, 19],
  homeRadius: 0.69,
  cruiseSpeed: 0.102,
  stroke: [0.106, 0.767],
});
