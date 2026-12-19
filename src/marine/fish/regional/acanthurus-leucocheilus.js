import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Whitecheek surgeonfish",
  scientificName: "Acanthurus leucocheilus",
  shape: "tang",
  proportions: [0.995, 1.035],
  body: "#485363",
  accent: "#f5ead8",
  mark: "face",
  length: 0.23,
  count: 2,
  sites: [20, 22, 25],
  reefRange: [3, 27],
  homeRadius: 3.05,
  cruiseSpeed: 0.23,
  stroke: [0.076, 0.721],
});
