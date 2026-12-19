import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 31. See docs/regional-fishes.md.
export default regionalFish({
  name: "Striped monocle bream",
  scientificName: "Scolopsis lineatus",
  shape: "bream",
  proportions: [0.974, 1.033],
  body: "#c8d6d6",
  accent: "#485363",
  mark: "stripes5",
  length: 0.19,
  count: 3,
  sites: [13, 14, 15, 24, 25, 26],
  reefRange: [3, 27],
  homeRadius: 3.19,
  cruiseSpeed: 0.209,
  stroke: [0.079, 0.658],
});
