import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Oriental maori wrasse",
  scientificName: "Oxycheilinus orientalis",
  shape: "forked",
  proportions: [0.933, 1.062],
  body: "#835439",
  accent: "#5a9969",
  mark: "cloud",
  length: 0.18,
  count: 1,
  sites: [8, 21, 25],
  reefRange: [3, 27],
  homeRadius: 2.59,
  cruiseSpeed: 0.202,
  stroke: [0.094, 0.568],
});
