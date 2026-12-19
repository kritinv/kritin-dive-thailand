import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 33. See docs/checklist.md.
export default specimen({
  name: "Freckled hawkfish",
  scientificName: "Paracirrhites fosteri",
  fieldMarks: "Black back on bronze with red flecks",
  shape: "hawk",
  proportions: [1.109, 1.01],
  body: "#b2814e",
  accent: "#17151c",
  mark: "back",
  detail:
    "color=mix(color,vec3(0.796,0.208,0.224),freckles(p.xy*vec2(26.,26.),.183));",
  length: 0.15,
  count: 1,
  sites: [0, 4, 26],
  reefRange: [8, 28],
  homeRadius: 0.824,
  cruiseSpeed: 0.116,
  stroke: [0.069, 0.825],
});
