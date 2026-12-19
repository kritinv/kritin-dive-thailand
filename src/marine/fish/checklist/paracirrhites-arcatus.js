import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 33. See docs/checklist.md.
export default specimen({
  name: "Arc-eye hawkfish",
  scientificName: "Paracirrhites arcatus",
  fieldMarks: "An orange arc around the eye and a pale stripe on the side",
  shape: "hawk",
  proportions: [1.098, 1.066],
  body: "#b85f39",
  accent: "#f8f4e7",
  mark: "stripe",
  detail:
    "color=mix(color,vec3(.99,.41,.04),spot(.014,abs(length(p.xy-vec2(.343,.079))-.057)));",
  length: 0.11,
  count: 1,
  sites: [1, 21, 22],
  reefRange: [5, 22],
  homeRadius: 0.804,
  cruiseSpeed: 0.091,
  stroke: [0.069, 0.793],
});
