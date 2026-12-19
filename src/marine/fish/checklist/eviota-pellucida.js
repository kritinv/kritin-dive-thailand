import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Transparent dwarfgoby",
  scientificName: "Eviota pellucida",
  fieldMarks: "Pink shading on pearl",
  shape: "goby",
  proportions: [0.942, 0.981],
  body: "#d9d7c5",
  accent: "#d67a85",
  mark: "plain",
  length: 0.02,
  count: 2,
  sites: [3, 4, 25],
  reefRange: [3, 20],
  homeRadius: 0.549,
  cruiseSpeed: 0.056,
  stroke: [0.067, 0.804],
});
