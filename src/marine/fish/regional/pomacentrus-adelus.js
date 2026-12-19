import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/regional-fishes.md.
export default regionalFish({
  name: "Obscure damsel",
  scientificName: "Pomacentrus adelus",
  shape: "damsel",
  proportions: [1.094, 0.999],
  body: "#835439",
  accent: "#ce4739",
  mark: "spot",
  length: 0.07,
  count: 3,
  sites: [3, 5, 28],
  reefRange: [3, 27],
  homeRadius: 2.63,
  cruiseSpeed: 0.172,
  stroke: [0.079, 0.568],
});
