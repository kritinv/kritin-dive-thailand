import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Yellowfin surgeonfish",
  scientificName: "Acanthurus xanthopterus",
  shape: "tang",
  proportions: [0.953, 1.011],
  body: "#c8d6d6",
  accent: "#f1c528",
  mark: "rim",
  length: 0.34,
  count: 2,
  sites: [4, 24, 26],
  reefRange: [3, 27],
  homeRadius: 2.86,
  cruiseSpeed: 0.352,
  stroke: [0.085, 0.744],
});
