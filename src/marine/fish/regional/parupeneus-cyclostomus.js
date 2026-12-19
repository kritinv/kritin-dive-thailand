import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 32. See docs/regional-fishes.md.
export default regionalFish({
  name: "Goldsaddle goatfish",
  scientificName: "Parupeneus cyclostomus",
  shape: "goat",
  proportions: [1.059, 1.009],
  body: "#f1c528",
  accent: "#f1c528",
  mark: "plain",
  length: 0.31,
  count: 3,
  sites: [2, 8, 26],
  reefRange: [3, 27],
  homeRadius: 2.75,
  cruiseSpeed: 0.349,
  stroke: [0.075, 0.676],
});
