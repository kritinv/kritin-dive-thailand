import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Belted dwarfgoby",
  scientificName: "Eviota infulata",
  fieldMarks: "Scarlet bars on pearl",
  shape: "goby",
  proportions: [0.994, 0.931],
  body: "#d9d7c5",
  accent: "#c4352c",
  mark: "bars4",
  length: 0.02,
  count: 2,
  sites: [21, 26, 27],
  reefRange: [8, 28],
  homeRadius: 0.655,
  cruiseSpeed: 0.045,
  stroke: [0.074, 0.814],
});
