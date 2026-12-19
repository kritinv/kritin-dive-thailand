import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Redbar anthias",
  scientificName: "Pseudanthias rubrizonatus",
  shape: "anthias",
  proportions: [1.02, 1.027],
  body: "#f0848b",
  accent: "#ce4739",
  mark: "bar",
  length: 0.09,
  count: 6,
  sites: [0, 5, 8, 25],
  reefRange: [8, 28],
  homeRadius: 2.5,
  cruiseSpeed: 0.142,
  stroke: [0.081, 0.643],
});
