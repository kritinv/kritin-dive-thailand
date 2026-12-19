import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/checklist.md.
export default regionalFish({
  name: "Indian sailfin anthias",
  scientificName: "Rabaulichthys stigmaticus",
  fieldMarks: "Red back on pink",
  shape: "anthias",
  proportions: [0.913, 0.973],
  body: "#d67a85",
  accent: "#cb3539",
  mark: "back",
  length: 0.08,
  count: 5,
  sites: [5, 22, 26],
  reefRange: [6, 27],
  homeRadius: 1.853,
  cruiseSpeed: 0.272,
  stroke: [0.083, 0.538],
});
