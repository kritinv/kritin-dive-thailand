import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 31. See docs/checklist.md.
export default regionalFish({
  name: "Goldspot emperor",
  scientificName: "Gnathodentex aurolineatus",
  fieldMarks: "Amber stripes on silver with yellow saddle",
  shape: "bream",
  proportions: [1.041, 0.946],
  body: "#b9c7ce",
  accent: "#e59525",
  mark: "stripes4",
  detail:
    "color=mix(color,vec3(0.969,0.827,0.243),spot(.047,length(p.xy-vec2(-.195,.073))));color=mix(color,lemon,spot(.059,length(p.xy-vec2(-.185,.083))));",
  length: 0.21,
  count: 10,
  sites: [20, 23, 24, 29],
  reefRange: [3, 20],
  homeRadius: 2.631,
  cruiseSpeed: 0.304,
  stroke: [0.089, 0.538],
});
