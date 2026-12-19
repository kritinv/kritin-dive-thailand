import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Indian parrotfish",
  scientificName: "Chlorurus capistratoides",
  shape: "beaked",
  proportions: [1.043, 0.949],
  body: "#5a9969",
  accent: "#28afbb",
  mark: "collar",
  length: 0.29,
  count: 2,
  sites: [2, 3, 20],
  reefRange: [3, 27],
  homeRadius: 2.97,
  cruiseSpeed: 0.256,
  stroke: [0.075, 0.731],
});
