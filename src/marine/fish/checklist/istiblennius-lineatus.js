import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 36. See docs/checklist.md.
export default specimen({
  name: "Lined rockskipper",
  scientificName: "Istiblennius lineatus",
  fieldMarks: "Umber stripes on gray",
  shape: "blenny",
  proportions: [0.917, 0.953],
  body: "#82868b",
  accent: "#5c4535",
  mark: "stripes4",
  length: 0.09,
  count: 1,
  sites: [8, 21, 25],
  reefRange: [2, 12],
  homeRadius: 0.684,
  cruiseSpeed: 0.083,
  stroke: [0.068, 0.855],
});
