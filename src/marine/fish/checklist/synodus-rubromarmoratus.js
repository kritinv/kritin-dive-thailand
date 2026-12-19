import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 23. See docs/checklist.md.
export default specimen({
  name: "Redmarbled lizardfish",
  scientificName: "Synodus rubromarmoratus",
  fieldMarks: "Rust mottling on ivory",
  shape: "lizard",
  proportions: [1.035, 0.917],
  body: "#e9e5d7",
  accent: "#b85f39",
  mark: "cloud",
  length: 0.1,
  count: 1,
  sites: [3, 24, 25],
  reefRange: [6, 21],
  homeRadius: 0.721,
  cruiseSpeed: 0.096,
  stroke: [0.066, 0.86],
});
