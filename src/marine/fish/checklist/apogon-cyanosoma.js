import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/checklist.md.
export default regionalFish({
  name: "Yellowstriped cardinalfish",
  scientificName: "Apogon cyanosoma",
  fieldMarks: "Amber stripes on ice",
  shape: "cardinal",
  proportions: [0.981, 1.021],
  body: "#b3dae3",
  accent: "#e59525",
  mark: "stripes6",
  length: 0.06,
  count: 9,
  sites: [3, 8, 22, 25],
  reefRange: [4, 19],
  homeRadius: 1.455,
  cruiseSpeed: 0.132,
  stroke: [0.067, 0.675],
});
