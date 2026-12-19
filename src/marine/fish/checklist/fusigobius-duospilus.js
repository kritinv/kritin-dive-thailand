import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Twospot goby",
  scientificName: "Fusigobius duospilus",
  fieldMarks: "Amber flecks on ivory",
  shape: "goby",
  proportions: [1.028, 1.044],
  body: "#e9e5d7",
  accent: "#e59525",
  mark: "dots",
  length: 0.04,
  count: 1,
  sites: [3, 24, 28],
  reefRange: [5, 22],
  homeRadius: 0.502,
  cruiseSpeed: 0.066,
  stroke: [0.071, 0.815],
});
