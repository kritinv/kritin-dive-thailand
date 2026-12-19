import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 30. See docs/regional-fishes.md.
export default regionalFish({
  name: "Randalls fusilier",
  scientificName: "Pterocaesio randalli",
  shape: "fusilier",
  proportions: [1.05, 1.062],
  body: "#28afbb",
  accent: "#f1c528",
  mark: "stripes2",
  length: 0.18,
  count: 10,
  sites: [1, 5, 26, 27],
  reefRange: [3, 27],
  homeRadius: 3.22,
  cruiseSpeed: 0.255,
  stroke: [0.076, 0.667],
});
