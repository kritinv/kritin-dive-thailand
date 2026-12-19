import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 32. See docs/regional-fishes.md.
export default regionalFish({
  name: "Longface emperor",
  scientificName: "Lethrinus olivaceus",
  shape: "bream",
  proportions: [1.014, 0.998],
  body: "#a6ad89",
  accent: "#78703e",
  mark: "cloud",
  length: 0.45,
  count: 3,
  sites: [8, 21, 27, 38, 39],
  reefRange: [3, 27],
  homeRadius: 3.04,
  cruiseSpeed: 0.398,
  stroke: [0.111, 0.561],
});
