import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Cutribbon wrasse",
  scientificName: "Stethojulis interrupta",
  shape: "rounded",
  proportions: [0.97, 1.083],
  body: "#5a9969",
  accent: "#28afbb",
  mark: "stripes2",
  length: 0.11,
  count: 1,
  sites: [3, 16, 18, 19, 22, 25],
  reefRange: [3, 18],
  homeRadius: 1.55,
  cruiseSpeed: 0.127,
  stroke: [0.074, 0.712],
});
