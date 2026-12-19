import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 31. See docs/regional-fishes.md.
export default regionalFish({
  name: "Whitecheek monocle bream",
  scientificName: "Scolopsis vosmeri",
  shape: "bream",
  proportions: [1.072, 0.913],
  body: "#918269",
  accent: "#f5ead8",
  mark: "collar",
  length: 0.2,
  count: 2,
  sites: [0, 5, 14, 16, 17, 20],
  reefRange: [3, 27],
  homeRadius: 2.58,
  cruiseSpeed: 0.216,
  stroke: [0.094, 0.54],
});
