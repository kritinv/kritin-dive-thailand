import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/checklist.md.
export default regionalFish({
  name: "Doublespotted queenfish",
  scientificName: "Scomberoides lysan",
  fieldMarks: "Charcoal flecks on steel",
  shape: "fusilier",
  proportions: [0.904, 1.033],
  body: "#7d98aa",
  accent: "#30343a",
  mark: "dots",
  length: 0.53,
  count: 4,
  sites: [0, 2, 4, 38, 39],
  reefRange: [8, 28],
  homeRadius: 6.148,
  cruiseSpeed: 0.913,
  stroke: [0.105, 0.269],
});
