import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 43. See docs/checklist.md.
export default specimen({
  name: "Reticulate boxfish",
  scientificName: "Ostracion solorensis",
  fieldMarks: "Blue mesh pattern on bronze",
  shape: "box",
  proportions: [0.967, 0.932],
  body: "#b2814e",
  accent: "#327dc0",
  mark: "honey",
  length: 0.1,
  count: 1,
  sites: [0, 1, 24],
  reefRange: [3, 20],
  homeRadius: 1.752,
  cruiseSpeed: 0.14,
  stroke: [0.024, 0.698],
});
