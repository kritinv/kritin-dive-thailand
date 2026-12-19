import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 36. See docs/checklist.md.
export default specimen({
  name: "Spotted coral blenny",
  scientificName: "Exallias brevis",
  fieldMarks: "Maroon spots on pearl",
  shape: "blenny",
  proportions: [0.921, 0.927],
  body: "#d9d7c5",
  accent: "#722434",
  mark: "spots",
  length: 0.1,
  count: 1,
  sites: [4, 20, 29],
  reefRange: [3, 20],
  homeRadius: 0.781,
  cruiseSpeed: 0.102,
  stroke: [0.072, 0.786],
});
