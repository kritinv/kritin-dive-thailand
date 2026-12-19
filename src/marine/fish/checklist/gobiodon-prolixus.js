import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Elongate coral goby",
  scientificName: "Gobiodon prolixus",
  fieldMarks: "Brown shading on olive",
  shape: "goby",
  proportions: [1.061, 1.015],
  body: "#787646",
  accent: "#775439",
  mark: "plain",
  length: 0.03,
  count: 2,
  sites: [21, 25, 28],
  reefRange: [3, 19],
  homeRadius: 0.495,
  cruiseSpeed: 0.055,
  stroke: [0.073, 0.798],
});
