import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Target shrimpgoby",
  scientificName: "Cryptocentrus strigilliceps",
  fieldMarks: "Brown bars on peach",
  shape: "goby",
  proportions: [0.959, 0.997],
  body: "#e7b591",
  accent: "#775439",
  mark: "bars5",
  length: 0.09,
  count: 1,
  sites: [3, 25, 26],
  reefRange: [6, 22],
  homeRadius: 0.736,
  cruiseSpeed: 0.088,
  stroke: [0.072, 0.792],
});
