import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/checklist.md.
export default regionalFish({
  name: "Oblique-banded cardinalfish",
  scientificName: "Apogon semiornatus",
  fieldMarks: "Umber band on pearl",
  shape: "cardinal",
  proportions: [0.91, 0.92],
  body: "#d9d7c5",
  accent: "#5c4535",
  mark: "bar",
  length: 0.05,
  count: 3,
  sites: [3, 5, 20],
  reefRange: [7, 28],
  homeRadius: 1.427,
  cruiseSpeed: 0.151,
  stroke: [0.069, 0.665],
});
