import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 39. See docs/checklist.md.
export default regionalFish({
  name: "Michel’s ghostgoby",
  scientificName: "Pleurosicya micheli",
  fieldMarks: "Rose side stripe on pale",
  shape: "goby",
  proportions: [0.992, 0.935],
  body: "#bdc3b2",
  accent: "#c7736b",
  mark: "stripe",
  length: 0.02,
  count: 1,
  sites: [20, 23, 26],
  reefRange: [8, 26],
  homeRadius: 0.497,
  cruiseSpeed: 0.059,
  stroke: [0.069, 0.796],
});
