import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Cloudy grouper",
  scientificName: "Epinephelus erythrurus",
  shape: "hind",
  proportions: [0.934, 1.02],
  body: "#835439",
  accent: "#f5ead8",
  mark: "cloud",
  length: 0.28,
  count: 1,
  sites: [6, 9, 12, 15, 24, 27],
  reefRange: [7, 33],
  homeRadius: 2.97,
  cruiseSpeed: 0.303,
  stroke: [0.098, 0.496],
});
