import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Herre’s dwarfgoby",
  scientificName: "Eviota herrei",
  fieldMarks: "Amber bars on champagne",
  shape: "goby",
  proportions: [0.995, 0.982],
  body: "#ddccb4",
  accent: "#e59525",
  mark: "bars5",
  length: 0.02,
  count: 1,
  sites: [8, 20, 23],
  reefRange: [5, 20],
  homeRadius: 0.469,
  cruiseSpeed: 0.056,
  stroke: [0.064, 0.836],
});
