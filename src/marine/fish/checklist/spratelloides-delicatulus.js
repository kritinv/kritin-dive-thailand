import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 22. See docs/checklist.md.
export default regionalFish({
  name: "Delicate round herring",
  scientificName: "Spratelloides delicatulus",
  fieldMarks: "Gray back on pearl",
  shape: "fusilier",
  proportions: [0.952, 1.069],
  body: "#d9d7c5",
  accent: "#82868b",
  mark: "back",
  length: 0.07,
  count: 36,
  sites: [0, 1, 3, 27],
  reefRange: [8, 31],
  homeRadius: 4.917,
  cruiseSpeed: 0.502,
  stroke: [0.109, 0.286],
});
