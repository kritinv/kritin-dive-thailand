import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 37. See docs/regional-fishes.md.
export default regionalFish({
  name: "Broadbarred shrimpgoby",
  scientificName: "Amblyeleotris gymnocephala",
  shape: "goby",
  proportions: [1.061, 0.929],
  body: "#c8d6d6",
  accent: "#835439",
  mark: "bars5",
  length: 0.11,
  count: 1,
  sites: [8, 22, 23],
  reefRange: [3, 18],
  homeRadius: 0.67,
  cruiseSpeed: 0.099,
  stroke: [0.078, 0.519],
});
