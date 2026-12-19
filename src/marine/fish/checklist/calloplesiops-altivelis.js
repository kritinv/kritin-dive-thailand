import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/checklist.md.
export default regionalFish({
  name: "Comet longfin",
  scientificName: "Calloplesiops altivelis",
  fieldMarks: "White flecks on charcoal with blue saddle",
  shape: "hind",
  proportions: [1.054, 0.962],
  body: "#30343a",
  accent: "#f8f4e7",
  mark: "dots",
  detail:
    "color=mix(color,vec3(0.196,0.490,0.753),spot(.047,length(p.xy-vec2(-.195,.073))));",
  length: 0.14,
  count: 1,
  sites: [4, 5, 25],
  reefRange: [8, 29],
  homeRadius: 2.713,
  cruiseSpeed: 0.278,
  stroke: [0.089, 0.481],
});
