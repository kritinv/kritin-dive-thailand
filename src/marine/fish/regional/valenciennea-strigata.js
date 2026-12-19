import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Blueband goby",
  scientificName: "Valenciennea strigata",
  shape: "goby",
  proportions: [0.961, 1.074],
  body: "#f5ead8",
  accent: "#f1c528",
  mark: "face",
  length: 0.13,
  count: 1,
  sites: [5, 22, 28],
  reefRange: [3, 24],
  homeRadius: 0.67,
  cruiseSpeed: 0.1,
  stroke: [0.103, 0.594],
});
