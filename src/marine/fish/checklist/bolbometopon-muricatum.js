import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/checklist.md.
export default regionalFish({
  name: "Green humphead parrotfish",
  scientificName: "Bolbometopon muricatum",
  fieldMarks: "Look for a high forehead above a heavy pale beak",
  shape: "beaked",
  proportions: [1.054, 1.004],
  body: "#809d8a",
  accent: "#377979",
  mark: "plain",
  length: 0.82,
  count: 3,
  sites: [1, 20, 24],
  reefRange: [4, 19],
  homeRadius: 3.606,
  cruiseSpeed: 0.663,
  stroke: [0.084, 0.515],
});
