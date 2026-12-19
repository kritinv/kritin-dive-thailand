import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Fiveband goby",
  scientificName: "Gobiopsis quinquecincta",
  fieldMarks: "Chestnut bars on champagne",
  shape: "goby",
  proportions: [1.033, 0.967],
  body: "#ddccb4",
  accent: "#813c2d",
  mark: "bars5",
  length: 0.06,
  count: 1,
  sites: [21, 25, 28],
  reefRange: [3, 14],
  homeRadius: 0.553,
  cruiseSpeed: 0.081,
  stroke: [0.073, 0.855],
});
