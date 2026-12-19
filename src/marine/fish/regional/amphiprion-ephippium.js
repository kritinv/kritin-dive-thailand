import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 33. See docs/regional-fishes.md.
export default regionalFish({
  name: "Saddleback red anemonefish",
  scientificName: "Amphiprion ephippium",
  shape: "clown",
  proportions: [1.075, 0.939],
  body: "#ce4739",
  accent: "#222630",
  mark: "saddle",
  length: 0.1,
  count: 2,
  sites: [2, 8, 21, 22, 24, 27],
  reefRange: [3, 18],
  homeRadius: 0.66,
  cruiseSpeed: 0.13,
  stroke: [0.08, 0.478],
});
