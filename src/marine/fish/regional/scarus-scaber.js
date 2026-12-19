import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Fivesaddle parrotfish",
  scientificName: "Scarus scaber",
  shape: "beaked",
  proportions: [0.929, 0.907],
  body: "#835439",
  accent: "#5a9969",
  mark: "dots",
  length: 0.25,
  count: 2,
  sites: [2, 21, 28],
  reefRange: [3, 27],
  homeRadius: 2.95,
  cruiseSpeed: 0.288,
  stroke: [0.106, 0.76],
});
