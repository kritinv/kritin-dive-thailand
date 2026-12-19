import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "White-lined dwarfgoby",
  scientificName: "Eviota albolineata",
  fieldMarks: "White side stripe on peach",
  shape: "goby",
  proportions: [0.951, 0.975],
  body: "#e7b591",
  accent: "#f8f4e7",
  mark: "stripe",
  length: 0.02,
  count: 2,
  sites: [8, 21, 25],
  reefRange: [2, 12],
  homeRadius: 0.562,
  cruiseSpeed: 0.048,
  stroke: [0.066, 0.819],
});
