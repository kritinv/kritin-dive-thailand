import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 37. See docs/regional-fishes.md.
export default regionalFish({
  name: "Wideband shrimpgoby",
  scientificName: "Amblyeleotris latifasciata",
  shape: "goby",
  proportions: [1.086, 1.057],
  body: "#f5ead8",
  accent: "#835439",
  mark: "bars4",
  length: 0.08,
  count: 1,
  sites: [5, 8, 20],
  reefRange: [3, 18],
  homeRadius: 0.68,
  cruiseSpeed: 0.074,
  stroke: [0.079, 0.427],
});
