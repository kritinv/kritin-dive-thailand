import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 24. See docs/checklist.md.
export default regionalFish({
  name: "Samoan silverside",
  scientificName: "Hypoatherina temminckii",
  fieldMarks: "Pearl side stripe on ice",
  shape: "fusilier",
  proportions: [0.954, 0.967],
  body: "#b3dae3",
  accent: "#d9d7c5",
  mark: "stripe",
  length: 0.08,
  count: 28,
  sites: [1, 4, 23, 28],
  reefRange: [4, 21],
  homeRadius: 2.345,
  cruiseSpeed: 0.275,
  stroke: [0.085, 0.486],
});
