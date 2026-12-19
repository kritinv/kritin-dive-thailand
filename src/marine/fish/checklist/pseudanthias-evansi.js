import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/checklist.md.
export default regionalFish({
  name: "Yellowback anthias",
  scientificName: "Pseudanthias evansi",
  fieldMarks: "Lemon back on violet",
  shape: "anthias",
  proportions: [0.906, 0.911],
  body: "#925ca7",
  accent: "#efc525",
  mark: "back",
  length: 0.1,
  count: 9,
  sites: [0, 4, 21, 24],
  reefRange: [6, 29],
  homeRadius: 2.294,
  cruiseSpeed: 0.295,
  stroke: [0.082, 0.546],
});
