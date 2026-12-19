import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/checklist.md.
export default regionalFish({
  name: "Goldlined rabbitfish",
  scientificName: "Siganus lineatus",
  fieldMarks: "Gold fine lines on steel with yellow saddle",
  shape: "tang",
  proportions: [1.036, 1.074],
  body: "#7d98aa",
  accent: "#d9a031",
  mark: "lines",
  detail:
    "color=mix(color,vec3(0.969,0.827,0.243),spot(.047,length(p.xy-vec2(-.195,.073))));",
  length: 0.24,
  count: 7,
  sites: [0, 22, 25],
  reefRange: [3, 20],
  homeRadius: 2.331,
  cruiseSpeed: 0.346,
  stroke: [0.082, 0.544],
});
