import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 36. See docs/checklist.md.
export default specimen({
  name: "Eye-bar blenny",
  scientificName: "Ecsenius paroculus",
  fieldMarks: "Charcoal face on stone",
  shape: "blenny",
  proportions: [0.977, 1.071],
  body: "#8e8981",
  accent: "#30343a",
  mark: "face",
  length: 0.06,
  count: 1,
  sites: [1, 21, 29],
  reefRange: [3, 21],
  homeRadius: 0.752,
  cruiseSpeed: 0.08,
  stroke: [0.067, 0.841],
});
