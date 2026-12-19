import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/regional-fishes.md.
export default regionalFish({
  name: "Nebulous wrasse",
  scientificName: "Halichoeres nebulosus",
  shape: "rounded",
  proportions: [1.024, 1.082],
  body: "#918269",
  accent: "#835439",
  mark: "cloud",
  length: 0.11,
  count: 1,
  sites: [3, 28, 29, 38, 39],
  reefRange: [3, 19],
  homeRadius: 1.55,
  cruiseSpeed: 0.145,
  stroke: [0.11, 0.652],
});
