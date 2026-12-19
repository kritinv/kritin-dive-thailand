import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Orangeshoulder surgeonfish",
  scientificName: "Acanthurus olivaceus",
  shape: "tang",
  proportions: [1.012, 1.014],
  body: "#835439",
  accent: "#e17831",
  mark: "spot",
  length: 0.26,
  count: 2,
  sites: [0, 3, 26],
  reefRange: [3, 27],
  homeRadius: 2.71,
  cruiseSpeed: 0.285,
  stroke: [0.064, 0.478],
});
