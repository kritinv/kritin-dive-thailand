import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 33. See docs/regional-fishes.md.
export default regionalFish({
  name: "Skunk anemonefish",
  scientificName: "Amphiprion akallopisos",
  shape: "clown",
  proportions: [1.097, 1.076],
  body: "#e17831",
  accent: "#f5ead8",
  mark: "back",
  length: 0.08,
  count: 3,
  sites: [2, 8, 21, 22, 24, 27],
  reefRange: [3, 21],
  homeRadius: 0.78,
  cruiseSpeed: 0.108,
  stroke: [0.106, 0.771],
});
