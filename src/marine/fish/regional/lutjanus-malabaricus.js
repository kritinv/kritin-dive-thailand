import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 30. See docs/regional-fishes.md.
export default regionalFish({
  name: "Malabar blood snapper",
  scientificName: "Lutjanus malabaricus",
  shape: "snapper",
  proportions: [1.029, 0.968],
  body: "#ce4739",
  accent: "#ce4739",
  mark: "back",
  length: 0.47,
  count: 3,
  sites: [3, 5, 22],
  reefRange: [3, 27],
  homeRadius: 3.68,
  cruiseSpeed: 0.489,
  stroke: [0.093, 0.5],
});
