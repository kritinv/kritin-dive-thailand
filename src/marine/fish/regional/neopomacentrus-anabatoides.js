import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/regional-fishes.md.
export default regionalFish({
  name: "Filipino demoiselle",
  scientificName: "Neopomacentrus anabatoides",
  shape: "damsel",
  proportions: [0.949, 1.02],
  body: "#918269",
  accent: "#f1c528",
  mark: "tail",
  length: 0.09,
  count: 2,
  sites: [0, 4, 5, 13, 16, 19, 38, 39],
  reefRange: [3, 27],
  homeRadius: 2.81,
  cruiseSpeed: 0.178,
  stroke: [0.071, 0.604],
});
