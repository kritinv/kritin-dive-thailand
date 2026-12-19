import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Green dwarfgoby",
  scientificName: "Eviota prasina",
  fieldMarks: "Amber bars on sage",
  shape: "goby",
  proportions: [0.958, 1.066],
  body: "#809d8a",
  accent: "#e59525",
  mark: "bars6",
  length: 0.02,
  count: 2,
  sites: [8, 21, 29],
  reefRange: [3, 14],
  homeRadius: 0.643,
  cruiseSpeed: 0.043,
  stroke: [0.069, 0.808],
});
