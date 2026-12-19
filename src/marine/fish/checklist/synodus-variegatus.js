import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 23. See docs/checklist.md.
export default specimen({
  name: "Variegated lizardfish",
  scientificName: "Synodus variegatus",
  fieldMarks: "Rust bars on ochre",
  shape: "lizard",
  proportions: [0.996, 1.074],
  body: "#c59046",
  accent: "#b85f39",
  mark: "bars6",
  length: 0.23,
  count: 1,
  sites: [25, 26, 28, 38, 39],
  reefRange: [6, 20],
  homeRadius: 1.169,
  cruiseSpeed: 0.158,
  stroke: [0.069, 0.805],
});
