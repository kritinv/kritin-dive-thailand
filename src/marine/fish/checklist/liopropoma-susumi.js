import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/checklist.md.
export default regionalFish({
  name: "Toothing basslet",
  scientificName: "Liopropoma susumi",
  fieldMarks: "Wine side stripe on gold",
  shape: "basslet",
  proportions: [0.961, 0.984],
  body: "#d9a031",
  accent: "#802942",
  mark: "stripe",
  length: 0.08,
  count: 2,
  sites: [1, 5, 23],
  reefRange: [7, 29],
  homeRadius: 2.669,
  cruiseSpeed: 0.247,
  stroke: [0.083, 0.506],
});
