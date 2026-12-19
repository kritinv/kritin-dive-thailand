import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/regional-fishes.md.
export default regionalFish({
  name: "Bluespotted tamarin",
  scientificName: "Anampses caeruleopunctatus",
  shape: "rounded",
  proportions: [1.024, 0.991],
  body: "#835439",
  accent: "#28afbb",
  mark: "dots",
  length: 0.2,
  count: 1,
  sites: [3, 15, 17, 18, 25, 27],
  reefRange: [3, 24],
  homeRadius: 1.38,
  cruiseSpeed: 0.209,
  stroke: [0.094, 0.639],
});
