import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/regional-fishes.md.
export default regionalFish({
  name: "Blue and gold damsel",
  scientificName: "Pomacentrus nagasakiensis",
  shape: "damsel",
  proportions: [1.021, 0.956],
  body: "#c8d6d6",
  accent: "#918269",
  mark: "bar",
  length: 0.09,
  count: 3,
  sites: [3, 4, 27],
  reefRange: [3, 27],
  homeRadius: 2.41,
  cruiseSpeed: 0.165,
  stroke: [0.112, 0.727],
});
