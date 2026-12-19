import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 31. See docs/regional-fishes.md.
export default regionalFish({
  name: "Common silverbiddy",
  scientificName: "Gerres oyena",
  shape: "bream",
  proportions: [1.013, 0.937],
  body: "#c8d6d6",
  accent: "#485363",
  mark: "stripes3",
  length: 0.16,
  count: 4,
  sites: [0, 4, 21, 26],
  reefRange: [3, 27],
  homeRadius: 2.97,
  cruiseSpeed: 0.249,
  stroke: [0.064, 0.538],
});
