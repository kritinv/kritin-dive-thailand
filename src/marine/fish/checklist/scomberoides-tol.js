import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/checklist.md.
export default regionalFish({
  name: "Needlescaled queenfish",
  scientificName: "Scomberoides tol",
  fieldMarks: "Navy spots on bluegray",
  shape: "fusilier",
  proportions: [0.931, 1.04],
  body: "#7195a1",
  accent: "#24324b",
  mark: "spots",
  length: 0.36,
  count: 6,
  sites: [4, 5, 26],
  reefRange: [8, 30],
  homeRadius: 5.422,
  cruiseSpeed: 0.756,
  stroke: [0.1, 0.284],
});
