import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Dusky dottyback",
  scientificName: "Pseudochromis fuscus",
  shape: "basslet",
  proportions: [0.961, 0.973],
  body: "#f1c528",
  accent: "#485363",
  mark: "plain",
  length: 0.08,
  count: 1,
  sites: [20, 27, 29],
  reefRange: [3, 18],
  homeRadius: 1.27,
  cruiseSpeed: 0.105,
  stroke: [0.095, 0.443],
});
