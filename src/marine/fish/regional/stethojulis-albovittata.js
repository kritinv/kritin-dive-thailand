import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Blue ribbon wrasse",
  scientificName: "Stethojulis albovittata",
  shape: "rounded",
  proportions: [1.046, 0.904],
  body: "#ce4739",
  accent: "#28afbb",
  mark: "stripes3",
  length: 0.11,
  count: 1,
  sites: [21, 25, 28],
  reefRange: [3, 17],
  homeRadius: 1.25,
  cruiseSpeed: 0.141,
  stroke: [0.084, 0.623],
});
