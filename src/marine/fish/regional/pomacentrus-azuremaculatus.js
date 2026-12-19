import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/regional-fishes.md.
export default regionalFish({
  name: "Bluespotted damsel",
  scientificName: "Pomacentrus azuremaculatus",
  shape: "damsel",
  proportions: [0.964, 0.944],
  body: "#835439",
  accent: "#28afbb",
  mark: "dots",
  length: 0.07,
  count: 2,
  sites: [0, 27, 28, 38, 39],
  reefRange: [3, 27],
  homeRadius: 2.81,
  cruiseSpeed: 0.179,
  stroke: [0.101, 0.734],
});
