import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/regional-fishes.md.
export default regionalFish({
  name: "Grey demoiselle",
  scientificName: "Chrysiptera glauca",
  shape: "damsel",
  proportions: [0.948, 0.945],
  body: "#485363",
  accent: "#835439",
  mark: "plain",
  length: 0.09,
  count: 2,
  sites: [3, 21, 24],
  reefRange: [3, 27],
  homeRadius: 2.87,
  cruiseSpeed: 0.175,
  stroke: [0.112, 0.736],
});
