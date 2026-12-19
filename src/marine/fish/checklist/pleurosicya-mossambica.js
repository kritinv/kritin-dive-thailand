import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 39. See docs/checklist.md.
export default regionalFish({
  name: "Mozambique ghostgoby",
  scientificName: "Pleurosicya mossambica",
  fieldMarks: "Pink side stripe on champagne",
  shape: "goby",
  proportions: [0.935, 0.992],
  body: "#ddccb4",
  accent: "#d67a85",
  mark: "stripe",
  length: 0.03,
  count: 2,
  sites: [23, 24, 25],
  reefRange: [8, 29],
  homeRadius: 0.594,
  cruiseSpeed: 0.063,
  stroke: [0.072, 0.786],
});
