import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/regional-fishes.md.
export default regionalFish({
  name: "Yellowbreast damsel",
  scientificName: "Pomacentrus xanthosternus",
  shape: "damsel",
  proportions: [1.061, 0.942],
  body: "#2856a9",
  accent: "#f1c528",
  mark: "belly",
  length: 0.08,
  count: 3,
  sites: [8, 22, 24],
  reefRange: [3, 27],
  homeRadius: 2.87,
  cruiseSpeed: 0.155,
  stroke: [0.096, 0.611],
});
