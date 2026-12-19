import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 36. See docs/checklist.md.
export default specimen({
  name: "Blue-spotted blenny",
  scientificName: "Blenniella cyanostigma",
  fieldMarks: "Blue flecks on stone",
  shape: "blenny",
  proportions: [0.958, 0.924],
  body: "#8e8981",
  accent: "#327dc0",
  mark: "dots",
  length: 0.08,
  count: 1,
  sites: [20, 21, 25],
  reefRange: [4, 12],
  homeRadius: 0.699,
  cruiseSpeed: 0.091,
  stroke: [0.073, 0.825],
});
