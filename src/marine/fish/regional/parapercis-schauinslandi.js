import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Redbarred sandperch",
  scientificName: "Parapercis schauinslandi",
  shape: "goby",
  proportions: [0.928, 0.983],
  body: "#f5ead8",
  accent: "#ce4739",
  mark: "bars7",
  length: 0.1,
  count: 1,
  sites: [5, 8, 22],
  reefRange: [3, 20],
  homeRadius: 0.73,
  cruiseSpeed: 0.094,
  stroke: [0.067, 0.552],
});
