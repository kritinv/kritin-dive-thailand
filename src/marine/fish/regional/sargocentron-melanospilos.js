import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 24. See docs/regional-fishes.md.
export default regionalFish({
  name: "Blackblotch squirrelfish",
  scientificName: "Sargocentron melanospilos",
  shape: "squirrel",
  proportions: [0.947, 0.916],
  body: "#ce4739",
  accent: "#f5ead8",
  mark: "dots",
  length: 0.16,
  count: 1,
  sites: [2, 25, 26],
  reefRange: [9, 31],
  homeRadius: 2.7,
  cruiseSpeed: 0.249,
  stroke: [0.09, 0.463],
});
