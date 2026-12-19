import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 31. See docs/checklist.md.
export default regionalFish({
  name: "Smalltooth emperor",
  scientificName: "Lethrinus microdon",
  fieldMarks: "Olive mottling on taupe",
  shape: "bream",
  proportions: [1.027, 1.062],
  body: "#a5947a",
  accent: "#787646",
  mark: "cloud",
  length: 0.32,
  count: 3,
  sites: [20, 24, 28],
  reefRange: [4, 21],
  homeRadius: 2.448,
  cruiseSpeed: 0.369,
  stroke: [0.089, 0.547],
});
