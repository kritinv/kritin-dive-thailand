import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Blue gudgeon",
  scientificName: "Ptereleotris microlepis",
  shape: "dart",
  proportions: [0.921, 0.985],
  body: "#c8d6d6",
  accent: "#28afbb",
  mark: "plain",
  length: 0.1,
  count: 3,
  sites: [2, 5, 13, 15, 17, 25],
  reefRange: [3, 22],
  homeRadius: 1.29,
  cruiseSpeed: 0.127,
  stroke: [0.095, 0.397],
});
