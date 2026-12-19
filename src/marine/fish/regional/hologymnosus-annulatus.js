import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Ring wrasse",
  scientificName: "Hologymnosus annulatus",
  shape: "forked",
  proportions: [0.964, 1.066],
  body: "#5a9969",
  accent: "#ce4739",
  mark: "bars9",
  length: 0.26,
  count: 1,
  sites: [0, 1, 8],
  reefRange: [3, 27],
  homeRadius: 2.83,
  cruiseSpeed: 0.281,
  stroke: [0.108, 0.573],
});
