import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Orange-spotted sleeper",
  scientificName: "Valenciennea puellaris",
  shape: "goby",
  proportions: [1.015, 1.033],
  body: "#f5ead8",
  accent: "#e17831",
  mark: "spots",
  length: 0.12,
  count: 1,
  sites: [8, 20, 27],
  reefRange: [3, 23],
  homeRadius: 0.65,
  cruiseSpeed: 0.118,
  stroke: [0.085, 0.458],
});
