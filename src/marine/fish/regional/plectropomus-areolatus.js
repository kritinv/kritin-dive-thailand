import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Squaretail coralgrouper",
  scientificName: "Plectropomus areolatus",
  shape: "hind",
  proportions: [0.991, 1.054],
  body: "#ce4739",
  accent: "#28afbb",
  mark: "spots",
  length: 0.39,
  count: 1,
  sites: [3, 8, 25],
  reefRange: [10, 32],
  homeRadius: 3.18,
  cruiseSpeed: 0.315,
  stroke: [0.104, 0.455],
});
