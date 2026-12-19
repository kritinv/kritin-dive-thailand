import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 30. See docs/regional-fishes.md.
export default regionalFish({
  name: "Golden snapper",
  scientificName: "Lutjanus johnii",
  shape: "snapper",
  proportions: [1.056, 0.911],
  body: "#f1c528",
  accent: "#918269",
  mark: "spot",
  length: 0.36,
  count: 3,
  sites: [1, 2, 3],
  reefRange: [3, 27],
  homeRadius: 3.08,
  cruiseSpeed: 0.396,
  stroke: [0.086, 0.509],
});
