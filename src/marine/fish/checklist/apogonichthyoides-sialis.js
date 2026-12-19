import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/checklist.md.
export default regionalFish({
  name: "Twinspot cardinalfish",
  scientificName: "Apogonichthyoides sialis",
  fieldMarks: "Ink flank patch on ochre",
  shape: "cardinal",
  proportions: [0.933, 1.01],
  body: "#c59046",
  accent: "#182330",
  mark: "spot",
  length: 0.09,
  count: 2,
  sites: [1, 25, 28],
  reefRange: [3, 22],
  homeRadius: 1.672,
  cruiseSpeed: 0.133,
  stroke: [0.071, 0.643],
});
