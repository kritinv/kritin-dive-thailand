import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 36. See docs/checklist.md.
export default specimen({
  name: "Lubbock’s blenny",
  scientificName: "Ecsenius lubbocki",
  fieldMarks: "Chocolate side stripe on ochre",
  shape: "blenny",
  proportions: [0.921, 1.006],
  body: "#c59046",
  accent: "#51322a",
  mark: "stripe",
  length: 0.04,
  count: 1,
  sites: [0, 1, 28],
  reefRange: [4, 21],
  homeRadius: 0.681,
  cruiseSpeed: 0.065,
  stroke: [0.069, 0.803],
});
