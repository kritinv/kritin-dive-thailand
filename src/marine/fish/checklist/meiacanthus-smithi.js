import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 36. See docs/checklist.md.
export default specimen({
  name: "Smith’s fangblenny",
  scientificName: "Meiacanthus smithi",
  fieldMarks: "Black back on pearl",
  shape: "blenny",
  proportions: [0.929, 0.955],
  body: "#d9d7c5",
  accent: "#17151c",
  mark: "back",
  length: 0.07,
  count: 2,
  sites: [3, 20, 25],
  reefRange: [4, 20],
  homeRadius: 0.624,
  cruiseSpeed: 0.082,
  stroke: [0.066, 0.851],
});
