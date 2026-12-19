import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 30. See docs/regional-fishes.md.
export default regionalFish({
  name: "Humpback snapper",
  scientificName: "Lutjanus gibbus",
  shape: "snapper",
  proportions: [0.961, 0.905],
  body: "#ce4739",
  accent: "#c8d6d6",
  mark: "rim",
  length: 0.33,
  count: 2,
  sites: [3, 8, 27],
  reefRange: [3, 27],
  homeRadius: 2.88,
  cruiseSpeed: 0.351,
  stroke: [0.11, 0.7],
});
