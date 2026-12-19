import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/checklist.md.
export default regionalFish({
  name: "Blackbanded trevally",
  scientificName: "Seriolina nigrofasciata",
  fieldMarks: "Charcoal bars on steel",
  shape: "jack",
  proportions: [0.955, 1.03],
  body: "#7d98aa",
  accent: "#30343a",
  mark: "bars6",
  length: 0.36,
  count: 2,
  sites: [0, 2, 3],
  reefRange: [7, 29],
  homeRadius: 5.207,
  cruiseSpeed: 0.713,
  stroke: [0.106, 0.278],
});
