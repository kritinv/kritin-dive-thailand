import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 36. See docs/checklist.md.
export default specimen({
  name: "Chestnut blenny",
  scientificName: "Cirripectes castaneus",
  fieldMarks: "Coral flecks on chestnut",
  shape: "blenny",
  proportions: [0.911, 1.007],
  body: "#813c2d",
  accent: "#e55c44",
  mark: "dots",
  length: 0.08,
  count: 1,
  sites: [8, 20, 28],
  reefRange: [4, 12],
  homeRadius: 0.797,
  cruiseSpeed: 0.077,
  stroke: [0.067, 0.828],
});
