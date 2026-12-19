import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 39. See docs/checklist.md.
export default regionalFish({
  name: "Flame pygmygoby",
  scientificName: "Trimma flammeum",
  fieldMarks: "Amber shading on red",
  shape: "goby",
  proportions: [1.049, 0.915],
  body: "#cb3539",
  accent: "#e59525",
  mark: "plain",
  length: 0.02,
  count: 2,
  sites: [3, 22, 26],
  reefRange: [6, 28],
  homeRadius: 0.513,
  cruiseSpeed: 0.056,
  stroke: [0.067, 0.787],
});
