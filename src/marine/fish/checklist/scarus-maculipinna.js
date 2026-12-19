import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/checklist.md.
export default regionalFish({
  name: "Dotted parrotfish",
  scientificName: "Scarus maculipinna",
  fieldMarks: "Rose flecks on mint",
  shape: "beaked",
  proportions: [1.049, 0.98],
  body: "#5bbdb2",
  accent: "#c7736b",
  mark: "dots",
  length: 0.27,
  count: 3,
  sites: [20, 21, 22],
  reefRange: [3, 22],
  homeRadius: 2.288,
  cruiseSpeed: 0.371,
  stroke: [0.085, 0.523],
});
