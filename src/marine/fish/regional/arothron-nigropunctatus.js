import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 43. See docs/regional-fishes.md.
export default regionalFish({
  name: "Blackspotted puffer",
  scientificName: "Arothron nigropunctatus",
  shape: "puffer",
  proportions: [0.94, 1.013],
  body: "#918269",
  accent: "#222630",
  mark: "spots",
  length: 0.21,
  count: 1,
  sites: [0, 1, 12, 16, 17, 24, 38, 39],
  reefRange: [3, 27],
  homeRadius: 2.79,
  cruiseSpeed: 0.223,
  stroke: [0.109, 0.509],
});
