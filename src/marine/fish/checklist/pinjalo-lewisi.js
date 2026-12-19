import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 30. See docs/checklist.md.
export default regionalFish({
  name: "Slender pinjalo",
  scientificName: "Pinjalo lewisi",
  fieldMarks: "Coral back on pink",
  shape: "snapper",
  proportions: [1.052, 0.961],
  body: "#d67a85",
  accent: "#e55c44",
  mark: "back",
  length: 0.28,
  count: 9,
  sites: [21, 24, 25, 27],
  reefRange: [8, 28],
  homeRadius: 2.707,
  cruiseSpeed: 0.342,
  stroke: [0.083, 0.488],
});
