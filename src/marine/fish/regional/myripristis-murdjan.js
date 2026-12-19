import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 24. See docs/regional-fishes.md.
export default regionalFish({
  name: "Pinecone soldierfish",
  scientificName: "Myripristis murdjan",
  shape: "soldier",
  proportions: [0.925, 0.933],
  body: "#ce4739",
  accent: "#485363",
  mark: "tail",
  length: 0.22,
  count: 8,
  sites: [0, 3, 20, 24, 38, 39],
  reefRange: [10, 25],
  homeRadius: 2.7,
  cruiseSpeed: 0.25,
  stroke: [0.099, 0.549],
});
