import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Beautiful goby",
  scientificName: "Exyrias bellissimus",
  fieldMarks: "Blue flecks on beige with orange spots",
  shape: "goby",
  proportions: [1.012, 0.914],
  body: "#cdb790",
  accent: "#327dc0",
  mark: "dots",
  detail:
    "color=mix(color,vec3(0.878,0.427,0.133),freckles(p.xy*vec2(12.,13.),.22));",
  length: 0.09,
  count: 2,
  sites: [20, 26, 28],
  reefRange: [5, 22],
  homeRadius: 0.639,
  cruiseSpeed: 0.082,
  stroke: [0.063, 0.803],
});
