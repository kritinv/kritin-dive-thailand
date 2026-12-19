import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 36. See docs/checklist.md.
export default specimen({
  name: "Red-spotted blenny",
  scientificName: "Blenniella chrysospilos",
  fieldMarks: "Orange spots on sage",
  shape: "blenny",
  proportions: [0.928, 0.915],
  body: "#809d8a",
  accent: "#e06d22",
  mark: "spots",
  length: 0.09,
  count: 1,
  sites: [25, 28, 29],
  reefRange: [3, 12],
  homeRadius: 0.736,
  cruiseSpeed: 0.095,
  stroke: [0.067, 0.804],
});
