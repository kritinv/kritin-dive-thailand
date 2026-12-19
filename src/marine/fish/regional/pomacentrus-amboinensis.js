import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/regional-fishes.md.
export default regionalFish({
  name: "Ambon damsel",
  scientificName: "Pomacentrus amboinensis",
  shape: "damsel",
  proportions: [1.06, 0.928],
  body: "#f1c528",
  accent: "#c8d6d6",
  mark: "back",
  length: 0.08,
  count: 3,
  sites: [2, 5, 27],
  reefRange: [3, 27],
  homeRadius: 2.75,
  cruiseSpeed: 0.185,
  stroke: [0.063, 0.664],
});
