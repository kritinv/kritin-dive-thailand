import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Eyebar goby",
  scientificName: "Gnatholepis anjerensis",
  fieldMarks: "Brown spots on sand",
  shape: "goby",
  proportions: [1.005, 1.053],
  body: "#c4b395",
  accent: "#775439",
  mark: "spots",
  length: 0.06,
  count: 2,
  sites: [8, 24, 29],
  reefRange: [5, 20],
  homeRadius: 0.744,
  cruiseSpeed: 0.066,
  stroke: [0.066, 0.834],
});
