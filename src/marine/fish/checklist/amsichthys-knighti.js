import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/checklist.md.
export default regionalFish({
  name: "Knight’s dottyback",
  scientificName: "Amsichthys knighti",
  fieldMarks: "Cream flecks on charcoal",
  shape: "basslet",
  proportions: [1.065, 0.97],
  body: "#30343a",
  accent: "#f2deb9",
  mark: "dots",
  length: 0.06,
  count: 1,
  sites: [22, 23, 28],
  reefRange: [5, 20],
  homeRadius: 2.685,
  cruiseSpeed: 0.253,
  stroke: [0.081, 0.512],
});
