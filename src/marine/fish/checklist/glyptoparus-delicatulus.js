import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 36. See docs/checklist.md.
export default specimen({
  name: "Delicate blenny",
  scientificName: "Glyptoparus delicatulus",
  fieldMarks: "Brown mottling on stone",
  shape: "blenny",
  proportions: [1.02, 1.039],
  body: "#8e8981",
  accent: "#775439",
  mark: "cloud",
  length: 0.04,
  count: 1,
  sites: [21, 25, 29],
  reefRange: [3, 12],
  homeRadius: 0.687,
  cruiseSpeed: 0.055,
  stroke: [0.066, 0.848],
});
