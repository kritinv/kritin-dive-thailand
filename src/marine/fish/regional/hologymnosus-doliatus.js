import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Candycane wrasse",
  scientificName: "Hologymnosus doliatus",
  shape: "forked",
  proportions: [1.003, 0.968],
  body: "#5a9969",
  accent: "#28afbb",
  mark: "bars12",
  length: 0.29,
  count: 1,
  sites: [3, 21, 28],
  reefRange: [3, 27],
  homeRadius: 3.25,
  cruiseSpeed: 0.341,
  stroke: [0.073, 0.449],
});
