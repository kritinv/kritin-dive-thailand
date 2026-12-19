import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 36. See docs/checklist.md.
export default specimen({
  name: "Nalolo blenny",
  scientificName: "Ecsenius nalolo",
  fieldMarks: "Gray fine lines on beige",
  shape: "blenny",
  proportions: [0.907, 0.916],
  body: "#cdb790",
  accent: "#82868b",
  mark: "lines",
  length: 0.05,
  count: 1,
  sites: [20, 21, 24],
  reefRange: [4, 22],
  homeRadius: 0.572,
  cruiseSpeed: 0.077,
  stroke: [0.065, 0.816],
});
