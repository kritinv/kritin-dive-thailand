import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Diadem goby",
  scientificName: "Istigobius diadema",
  fieldMarks: "Ice flecks on beige",
  shape: "goby",
  proportions: [0.937, 1.068],
  body: "#cdb790",
  accent: "#b3dae3",
  mark: "dots",
  length: 0.07,
  count: 1,
  sites: [8, 26, 29],
  reefRange: [6, 23],
  homeRadius: 0.783,
  cruiseSpeed: 0.084,
  stroke: [0.068, 0.801],
});
