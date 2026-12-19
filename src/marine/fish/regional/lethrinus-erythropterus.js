import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 31. See docs/regional-fishes.md.
export default regionalFish({
  name: "Longfin emperor",
  scientificName: "Lethrinus erythropterus",
  shape: "bream",
  proportions: [1.06, 1.032],
  body: "#918269",
  accent: "#ce4739",
  mark: "rim",
  length: 0.27,
  count: 3,
  sites: [5, 15, 17, 18, 22, 28],
  reefRange: [3, 27],
  homeRadius: 2.72,
  cruiseSpeed: 0.304,
  stroke: [0.11, 0.456],
});
