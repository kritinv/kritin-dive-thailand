import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/checklist.md.
export default regionalFish({
  name: "Yellow-banded possum wrasse",
  scientificName: "Wetmorella nigropinnata",
  fieldMarks: "Gold shoulder band on brown",
  shape: "rounded",
  proportions: [1.018, 1.027],
  body: "#775439",
  accent: "#d9a031",
  mark: "collar",
  length: 0.06,
  count: 1,
  sites: [8, 24, 25],
  reefRange: [7, 27],
  homeRadius: 2.468,
  cruiseSpeed: 0.211,
  stroke: [0.088, 0.549],
});
