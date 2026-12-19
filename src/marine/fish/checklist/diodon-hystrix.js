import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 43. See docs/checklist.md.
export default regionalFish({
  name: "Spotfin porcupinefish",
  scientificName: "Diodon hystrix",
  fieldMarks: "Dark flecks on beige",
  shape: "puffer",
  proportions: [1.029, 1.031],
  body: "#cdb790",
  accent: "#302825",
  mark: "dots",
  length: 0.36,
  count: 1,
  sites: [23, 24, 26, 38, 39],
  reefRange: [6, 26],
  homeRadius: 1.924,
  cruiseSpeed: 0.22,
  stroke: [0.066, 0.71],
});
