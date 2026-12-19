import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 36. See docs/checklist.md.
export default specimen({
  name: "Jewelled blenny",
  scientificName: "Salarias fasciatus",
  fieldMarks: "Olive bars on beige with white flecks",
  shape: "blenny",
  proportions: [0.969, 0.97],
  body: "#cdb790",
  accent: "#787646",
  mark: "bars6",
  detail:
    "color=mix(color,vec3(0.973,0.957,0.906),freckles(p.xy*vec2(26.,26.),.183));",
  length: 0.1,
  count: 1,
  sites: [20, 28, 29],
  reefRange: [4, 15],
  homeRadius: 0.827,
  cruiseSpeed: 0.098,
  stroke: [0.066, 0.796],
});
