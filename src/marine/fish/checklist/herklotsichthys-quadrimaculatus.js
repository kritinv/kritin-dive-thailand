import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 22. See docs/checklist.md.
export default regionalFish({
  name: "Bluestripe herring",
  scientificName: "Herklotsichthys quadrimaculatus",
  fieldMarks: "Azure side stripe on silver",
  shape: "fusilier",
  proportions: [0.851, 1.055],
  body: "#b9c7ce",
  accent: "#2696c9",
  mark: "stripe",
  length: 0.11,
  count: 27,
  sites: [0, 2, 4, 27],
  reefRange: [7, 30],
  homeRadius: 5.358,
  cruiseSpeed: 0.433,
  stroke: [0.107, 0.308],
});
