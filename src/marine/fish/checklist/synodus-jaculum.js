import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 23. See docs/checklist.md.
export default specimen({
  name: "Lighthouse lizardfish",
  scientificName: "Synodus jaculum",
  fieldMarks: "Brown bars on sage",
  shape: "lizard",
  proportions: [1.062, 1.072],
  body: "#809d8a",
  accent: "#775439",
  mark: "bars6",
  length: 0.16,
  count: 1,
  sites: [8, 20, 25],
  reefRange: [6, 23],
  homeRadius: 1.037,
  cruiseSpeed: 0.121,
  stroke: [0.067, 0.827],
});
