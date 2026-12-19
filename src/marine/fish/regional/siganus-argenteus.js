import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Streamlined spinefoot",
  scientificName: "Siganus argenteus",
  shape: "tang",
  proportions: [1.058, 0.991],
  body: "#c8d6d6",
  accent: "#28afbb",
  mark: "dots",
  length: 0.25,
  count: 2,
  sites: [3, 21, 25, 38, 39],
  reefRange: [3, 27],
  homeRadius: 3.24,
  cruiseSpeed: 0.319,
  stroke: [0.106, 0.405],
});
