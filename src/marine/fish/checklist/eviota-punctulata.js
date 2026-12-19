import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Spotted dwarfgoby",
  scientificName: "Eviota punctulata",
  fieldMarks: "Brown flecks on rose",
  shape: "goby",
  proportions: [0.977, 0.956],
  body: "#c7736b",
  accent: "#775439",
  mark: "dots",
  length: 0.02,
  count: 2,
  sites: [20, 21, 29],
  reefRange: [2, 14],
  homeRadius: 0.567,
  cruiseSpeed: 0.059,
  stroke: [0.069, 0.857],
});
