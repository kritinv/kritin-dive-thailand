import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/checklist.md.
export default regionalFish({
  name: "Yellowback tubelip",
  scientificName: "Labropsis xanthonota",
  fieldMarks: "Gold back on coal",
  shape: "rounded",
  proportions: [1.057, 0.968],
  body: "#262527",
  accent: "#d9a031",
  mark: "back",
  length: 0.09,
  count: 2,
  sites: [1, 21, 29],
  reefRange: [5, 20],
  homeRadius: 2.298,
  cruiseSpeed: 0.286,
  stroke: [0.088, 0.524],
});
