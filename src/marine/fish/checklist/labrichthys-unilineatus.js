import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/checklist.md.
export default regionalFish({
  name: "Tubelip wrasse",
  scientificName: "Labrichthys unilineatus",
  fieldMarks: "Ice side stripe on brown",
  shape: "rounded",
  proportions: [0.984, 0.945],
  body: "#775439",
  accent: "#b3dae3",
  mark: "stripe",
  length: 0.12,
  count: 2,
  sites: [0, 4, 20],
  reefRange: [4, 19],
  homeRadius: 2.439,
  cruiseSpeed: 0.296,
  stroke: [0.08, 0.495],
});
