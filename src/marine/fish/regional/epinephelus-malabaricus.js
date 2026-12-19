import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Malabar grouper",
  scientificName: "Epinephelus malabaricus",
  shape: "hind",
  proportions: [0.98, 0.944],
  body: "#835439",
  accent: "#222630",
  mark: "spots",
  length: 0.65,
  count: 1,
  sites: [0, 1, 2],
  reefRange: [7, 33],
  homeRadius: 4.12,
  cruiseSpeed: 0.564,
  stroke: [0.085, 0.579],
});
