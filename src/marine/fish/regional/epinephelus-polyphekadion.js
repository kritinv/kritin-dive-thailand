import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Camouflage grouper",
  scientificName: "Epinephelus polyphekadion",
  shape: "hind",
  proportions: [1.0, 1.038],
  body: "#918269",
  accent: "#835439",
  mark: "cloud",
  length: 0.37,
  count: 1,
  sites: [8, 20, 26],
  reefRange: [6, 27],
  homeRadius: 3.42,
  cruiseSpeed: 0.386,
  stroke: [0.071, 0.477],
});
