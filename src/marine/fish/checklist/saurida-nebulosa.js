import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 22. See docs/checklist.md.
export default specimen({
  name: "Clouded lizardfish",
  scientificName: "Saurida nebulosa",
  fieldMarks: "Olive mottling on stone",
  shape: "lizard",
  proportions: [1.005, 0.976],
  body: "#8e8981",
  accent: "#787646",
  mark: "cloud",
  length: 0.17,
  count: 1,
  sites: [26, 28, 29],
  reefRange: [4, 21],
  homeRadius: 0.908,
  cruiseSpeed: 0.131,
  stroke: [0.065, 0.838],
});
