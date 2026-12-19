import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 22. See docs/checklist.md.
export default regionalFish({
  name: "Milkfish",
  scientificName: "Chanos chanos",
  fieldMarks: "Teal back on silver",
  shape: "fusilier",
  proportions: [0.951, 0.936],
  body: "#b9c7ce",
  accent: "#377979",
  mark: "back",
  length: 0.47,
  count: 6,
  sites: [2, 3, 24, 38, 39],
  reefRange: [9, 30],
  homeRadius: 5.841,
  cruiseSpeed: 0.926,
  stroke: [0.11, 0.299],
});
