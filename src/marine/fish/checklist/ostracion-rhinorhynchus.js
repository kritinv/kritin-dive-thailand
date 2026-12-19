import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 43. See docs/checklist.md.
export default specimen({
  name: "Horn-nosed boxfish",
  scientificName: "Ostracion rhinorhynchus",
  fieldMarks: "Dark spots on beige",
  shape: "box",
  proportions: [1, 1.034],
  body: "#cdb790",
  accent: "#302825",
  mark: "spots",
  length: 0.2,
  count: 1,
  sites: [23, 24, 29],
  reefRange: [4, 22],
  homeRadius: 1.683,
  cruiseSpeed: 0.186,
  stroke: [0.03, 0.709],
});
