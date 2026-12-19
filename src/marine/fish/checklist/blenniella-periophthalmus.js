import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 36. See docs/checklist.md.
export default specimen({
  name: "Blue-dashed blenny",
  scientificName: "Blenniella periophthalmus",
  fieldMarks: "Ice fine lines on beige",
  shape: "blenny",
  proportions: [0.968, 1.043],
  body: "#cdb790",
  accent: "#b3dae3",
  mark: "lines",
  length: 0.08,
  count: 1,
  sites: [20, 21, 29],
  reefRange: [3, 13],
  homeRadius: 0.711,
  cruiseSpeed: 0.077,
  stroke: [0.064, 0.811],
});
