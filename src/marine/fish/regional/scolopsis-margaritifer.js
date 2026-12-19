import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 31. See docs/regional-fishes.md.
export default regionalFish({
  name: "Pearly monocle bream",
  scientificName: "Scolopsis margaritifer",
  shape: "bream",
  proportions: [0.935, 0.994],
  body: "#c8d6d6",
  accent: "#28afbb",
  mark: "dots",
  length: 0.18,
  count: 2,
  sites: [5, 24, 29],
  reefRange: [3, 27],
  homeRadius: 2.82,
  cruiseSpeed: 0.266,
  stroke: [0.077, 0.603],
});
