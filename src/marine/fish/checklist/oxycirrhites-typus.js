import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 33. See docs/checklist.md.
export default specimen({
  name: "Longnose hawkfish",
  scientificName: "Oxycirrhites typus",
  fieldMarks: "A red grid over a white body and a long pointed snout",
  shape: "hawk",
  proportions: [1.017, 0.992],
  body: "#d9d7c5",
  accent: "#cb3539",
  mark: "honey",
  detail:
    "color=mix(ivory,vec3(.82,.18,.04),max(spot(.071,abs(fract(x*10.)-.5)),spot(.078,abs(fract(y*13.)-.5))));",
  length: 0.1,
  count: 2,
  sites: [1, 20, 25],
  reefRange: [8, 29],
  homeRadius: 0.847,
  cruiseSpeed: 0.092,
  stroke: [0.065, 0.8],
});
