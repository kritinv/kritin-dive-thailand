import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 24. See docs/regional-fishes.md.
export default regionalFish({
  name: "Crowned squirrelfish",
  scientificName: "Sargocentron diadema",
  shape: "squirrel",
  proportions: [1.044, 1.004],
  body: "#c8d6d6",
  accent: "#ce4739",
  mark: "stripes7",
  length: 0.14,
  count: 1,
  sites: [23, 24, 28],
  reefRange: [6, 32],
  homeRadius: 2.85,
  cruiseSpeed: 0.232,
  stroke: [0.097, 0.616],
});
