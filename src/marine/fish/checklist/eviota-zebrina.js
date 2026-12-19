import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Zebra dwarfgoby",
  scientificName: "Eviota zebrina",
  fieldMarks: "Red bars on pink",
  shape: "goby",
  proportions: [0.987, 0.98],
  body: "#d67a85",
  accent: "#cb3539",
  mark: "bars7",
  length: 0.02,
  count: 2,
  sites: [0, 5, 23],
  reefRange: [6, 29],
  homeRadius: 0.584,
  cruiseSpeed: 0.06,
  stroke: [0.074, 0.837],
});
