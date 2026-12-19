import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 24. See docs/checklist.md.
export default regionalFish({
  name: "Tropical silverside",
  scientificName: "Atherinomorus duodecimalis",
  fieldMarks: "White side stripe on steel",
  shape: "fusilier",
  proportions: [0.955, 1.068],
  body: "#7d98aa",
  accent: "#f8f4e7",
  mark: "stripe",
  length: 0.08,
  count: 26,
  sites: [3, 4, 24, 25],
  reefRange: [3, 21],
  homeRadius: 2.153,
  cruiseSpeed: 0.251,
  stroke: [0.082, 0.491],
});
