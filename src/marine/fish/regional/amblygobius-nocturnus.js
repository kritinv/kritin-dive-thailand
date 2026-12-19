import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 37. See docs/regional-fishes.md.
export default regionalFish({
  name: "Nocturnal goby",
  scientificName: "Amblygobius nocturnus",
  shape: "goby",
  proportions: [1.009, 0.908],
  body: "#ab8f6b",
  accent: "#623d29",
  mark: "stripes2",
  length: 0.07,
  count: 1,
  sites: [6, 8, 13, 14, 21, 27],
  reefRange: [3, 25],
  homeRadius: 0.68,
  cruiseSpeed: 0.076,
  stroke: [0.063, 0.713],
});
