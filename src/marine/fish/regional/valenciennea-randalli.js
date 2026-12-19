import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Randalls sleeper",
  scientificName: "Valenciennea randalli",
  shape: "goby",
  proportions: [1.044, 0.955],
  body: "#f5ead8",
  accent: "#e17831",
  mark: "stripes2",
  length: 0.11,
  count: 1,
  sites: [3, 22, 25],
  reefRange: [3, 22],
  homeRadius: 0.77,
  cruiseSpeed: 0.11,
  stroke: [0.063, 0.523],
});
