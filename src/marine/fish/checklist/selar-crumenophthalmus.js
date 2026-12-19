import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/checklist.md.
export default regionalFish({
  name: "Bigeye scad",
  scientificName: "Selar crumenophthalmus",
  fieldMarks: "Olive back on silver with amber side stripe",
  shape: "fusilier",
  proportions: [0.84, 0.916],
  body: "#b9c7ce",
  accent: "#787646",
  mark: "back",
  detail: "color=mix(color,vec3(0.898,0.584,0.145),spot(.022,abs(y-.052*x)));",
  length: 0.2,
  count: 32,
  sites: [2, 3, 24, 27],
  reefRange: [8, 29],
  homeRadius: 5.578,
  cruiseSpeed: 0.639,
  stroke: [0.103, 0.265],
});
