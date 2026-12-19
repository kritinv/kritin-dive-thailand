import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 23. See docs/checklist.md.
export default specimen({
  name: "Sand lizardfish",
  scientificName: "Synodus dermatogenys",
  fieldMarks: "Bronze spots on sand",
  shape: "lizard",
  proportions: [1.083, 0.971],
  body: "#c4b395",
  accent: "#b2814e",
  mark: "spots",
  length: 0.21,
  count: 1,
  sites: [3, 8, 25],
  reefRange: [5, 23],
  homeRadius: 1.135,
  cruiseSpeed: 0.157,
  stroke: [0.065, 0.814],
});
