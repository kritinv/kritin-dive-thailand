import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Areolate grouper",
  scientificName: "Epinephelus areolatus",
  shape: "hind",
  proportions: [1.026, 0.998],
  body: "#c8d6d6",
  accent: "#f5ead8",
  mark: "honey",
  length: 0.34,
  count: 1,
  sites: [3, 4, 8],
  reefRange: [9, 32],
  homeRadius: 2.88,
  cruiseSpeed: 0.342,
  stroke: [0.076, 0.404],
});
