import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Blunthead wrasse",
  scientificName: "Thalassoma amblycephalum",
  shape: "forked",
  proportions: [0.951, 0.912],
  body: "#5a9969",
  accent: "#e17831",
  mark: "tail",
  length: 0.13,
  count: 1,
  sites: [3, 21, 23],
  reefRange: [3, 27],
  homeRadius: 2.83,
  cruiseSpeed: 0.201,
  stroke: [0.074, 0.669],
});
