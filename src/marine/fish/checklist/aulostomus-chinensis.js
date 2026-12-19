import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 25. See docs/checklist.md.
export default specimen({
  name: "Chinese trumpetfish",
  scientificName: "Aulostomus chinensis",
  fieldMarks: "A long trumpet-shaped snout and a small rounded tail",
  shape: "trumpet",
  proportions: [0.972, 0.964],
  body: "#787646",
  accent: "#f2deb9",
  mark: "lines",
  length: 0.54,
  count: 1,
  sites: [22, 24, 25],
  reefRange: [6, 26],
  homeRadius: 2.413,
  cruiseSpeed: 0.303,
  stroke: [0.068, 0.699],
});
