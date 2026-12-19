import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 36. See docs/checklist.md.
export default specimen({
  name: "Piano fangblenny",
  scientificName: "Plagiotremus tapeinosoma",
  fieldMarks: "Black side stripe on pearl",
  shape: "blenny",
  proportions: [0.993, 0.918],
  body: "#d9d7c5",
  accent: "#17151c",
  mark: "stripe",
  length: 0.1,
  count: 1,
  sites: [1, 20, 28],
  reefRange: [3, 19],
  homeRadius: 0.818,
  cruiseSpeed: 0.09,
  stroke: [0.071, 0.841],
});
