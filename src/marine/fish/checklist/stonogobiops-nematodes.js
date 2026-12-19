import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 39. See docs/checklist.md.
export default regionalFish({
  name: "Blackray shrimpgoby",
  scientificName: "Stonogobiops nematodes",
  fieldMarks: "Charcoal bars on white with yellow face",
  shape: "dart",
  proportions: [0.91, 1.056],
  body: "#f8f4e7",
  accent: "#30343a",
  mark: "bars4",
  detail: "color=mix(color,vec3(0.969,0.827,0.243),smoothstep(.211,.312,x));",
  length: 0.05,
  count: 2,
  sites: [8, 21, 26],
  reefRange: [6, 21],
  homeRadius: 1.737,
  cruiseSpeed: 0.255,
  stroke: [0.082, 0.538],
});
