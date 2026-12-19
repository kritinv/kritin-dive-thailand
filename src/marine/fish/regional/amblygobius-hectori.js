import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 37. See docs/regional-fishes.md.
export default regionalFish({
  name: "Hectors goby",
  scientificName: "Amblygobius hectori",
  shape: "goby",
  proportions: [1.051, 1.021],
  body: "#485363",
  accent: "#f1c528",
  mark: "stripes3",
  length: 0.06,
  count: 1,
  sites: [3, 21, 28],
  reefRange: [3, 22],
  homeRadius: 0.61,
  cruiseSpeed: 0.064,
  stroke: [0.106, 0.447],
});
