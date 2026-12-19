import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 36. See docs/checklist.md.
export default specimen({
  name: "Blackflap blenny",
  scientificName: "Cirripectes auritus",
  fieldMarks: "Charcoal shoulder band on brown",
  shape: "blenny",
  proportions: [0.924, 1.082],
  body: "#775439",
  accent: "#30343a",
  mark: "collar",
  length: 0.08,
  count: 1,
  sites: [20, 25, 28],
  reefRange: [2, 14],
  homeRadius: 0.795,
  cruiseSpeed: 0.079,
  stroke: [0.072, 0.82],
});
