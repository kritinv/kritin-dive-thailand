import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 33. See docs/checklist.md.
export default specimen({
  name: "Dwarf hawkfish",
  scientificName: "Cirrhitichthys falco",
  fieldMarks: "Red bars on white",
  shape: "hawk",
  proportions: [1.02, 1.044],
  body: "#f8f4e7",
  accent: "#cb3539",
  mark: "bars5",
  length: 0.07,
  count: 1,
  sites: [0, 4, 28],
  reefRange: [4, 20],
  homeRadius: 0.627,
  cruiseSpeed: 0.075,
  stroke: [0.073, 0.858],
});
