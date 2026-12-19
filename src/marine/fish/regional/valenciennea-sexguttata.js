import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Sixspot goby",
  scientificName: "Valenciennea sexguttata",
  shape: "goby",
  proportions: [0.995, 0.999],
  body: "#f5ead8",
  accent: "#28afbb",
  mark: "dots",
  length: 0.12,
  count: 1,
  sites: [2, 12, 13, 18, 23, 29],
  reefRange: [3, 24],
  homeRadius: 0.61,
  cruiseSpeed: 0.09,
  stroke: [0.104, 0.541],
});
