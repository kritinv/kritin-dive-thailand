import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "White-edged lyretail",
  scientificName: "Variola albimarginata",
  shape: "hind",
  proportions: [1.045, 0.982],
  body: "#ce4739",
  accent: "#f5ead8",
  mark: "rim",
  length: 0.39,
  count: 1,
  sites: [3, 4, 27],
  reefRange: [10, 31],
  homeRadius: 2.95,
  cruiseSpeed: 0.334,
  stroke: [0.069, 0.661],
});
