import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/checklist.md.
export default regionalFish({
  name: "Candystripe cardinalfish",
  scientificName: "Apogon endekataenia",
  fieldMarks: "Brown stripes on beige",
  shape: "cardinal",
  proportions: [0.957, 1.001],
  body: "#cdb790",
  accent: "#775439",
  mark: "stripes8",
  length: 0.09,
  count: 4,
  sites: [0, 3, 23],
  reefRange: [4, 21],
  homeRadius: 1.645,
  cruiseSpeed: 0.149,
  stroke: [0.073, 0.669],
});
