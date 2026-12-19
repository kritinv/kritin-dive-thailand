import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 23. See docs/checklist.md.
export default specimen({
  name: "Brushtooth lizardfish",
  scientificName: "Saurida undosquamis",
  fieldMarks: "Olive spots on taupe",
  shape: "lizard",
  proportions: [1.052, 0.991],
  body: "#a5947a",
  accent: "#787646",
  mark: "spots",
  length: 0.26,
  count: 1,
  sites: [8, 21, 29],
  reefRange: [5, 20],
  homeRadius: 1.351,
  cruiseSpeed: 0.184,
  stroke: [0.063, 0.836],
});
