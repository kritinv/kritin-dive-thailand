import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 31. See docs/regional-fishes.md.
export default regionalFish({
  name: "Orange-spotted emperor",
  scientificName: "Lethrinus erythracanthus",
  shape: "bream",
  proportions: [0.958, 1.062],
  body: "#835439",
  accent: "#e17831",
  mark: "rim",
  length: 0.39,
  count: 2,
  sites: [20, 25, 28],
  reefRange: [3, 27],
  homeRadius: 3.12,
  cruiseSpeed: 0.31,
  stroke: [0.098, 0.667],
});
