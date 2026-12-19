import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Starspotted grouper",
  scientificName: "Epinephelus hexagonatus",
  shape: "hind",
  proportions: [0.942, 0.956],
  body: "#c8d6d6",
  accent: "#835439",
  mark: "honey",
  length: 0.24,
  count: 1,
  sites: [3, 24, 26],
  reefRange: [8, 25],
  homeRadius: 2.87,
  cruiseSpeed: 0.245,
  stroke: [0.061, 0.437],
});
