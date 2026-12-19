import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/checklist.md.
export default regionalFish({
  name: "Smallspotted dart",
  scientificName: "Trachinotus bailloni",
  fieldMarks: "Black flecks on silver",
  shape: "jack",
  proportions: [1.023, 0.976],
  body: "#b9c7ce",
  accent: "#17151c",
  mark: "dots",
  length: 0.23,
  count: 7,
  sites: [20, 26, 29],
  reefRange: [6, 21],
  homeRadius: 3.13,
  cruiseSpeed: 0.327,
  stroke: [0.08, 0.505],
});
