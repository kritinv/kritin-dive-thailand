import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/checklist.md.
export default regionalFish({
  name: "Carolines parrotfish",
  scientificName: "Calotomus carolinus",
  fieldMarks: "Rose face on green",
  shape: "beaked",
  proportions: [0.986, 1.064],
  body: "#4d9879",
  accent: "#c7736b",
  mark: "face",
  length: 0.3,
  count: 1,
  sites: [21, 24, 28],
  reefRange: [5, 21],
  homeRadius: 2.686,
  cruiseSpeed: 0.372,
  stroke: [0.081, 0.536],
});
