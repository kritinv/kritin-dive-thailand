import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Afele’s dwarfgoby",
  scientificName: "Eviota afelei",
  fieldMarks: "Red bars on rose",
  shape: "goby",
  proportions: [1.032, 0.93],
  body: "#c7736b",
  accent: "#cb3539",
  mark: "bars6",
  length: 0.02,
  count: 2,
  sites: [1, 4, 23],
  reefRange: [3, 19],
  homeRadius: 0.631,
  cruiseSpeed: 0.05,
  stroke: [0.069, 0.848],
});
