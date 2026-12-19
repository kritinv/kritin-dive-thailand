import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Zoned dwarfgoby",
  scientificName: "Eviota zonura",
  fieldMarks: "Brown bars on gold",
  shape: "goby",
  proportions: [1.04, 1.038],
  body: "#d9a031",
  accent: "#775439",
  mark: "bars5",
  length: 0.02,
  count: 2,
  sites: [23, 24, 25],
  reefRange: [3, 21],
  homeRadius: 0.679,
  cruiseSpeed: 0.053,
  stroke: [0.073, 0.832],
});
