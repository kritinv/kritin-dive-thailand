import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Shoulderspot goby",
  scientificName: "Fusigobius humeralis",
  fieldMarks: "Amber flecks on cream with ink shoulder band",
  shape: "goby",
  proportions: [0.988, 0.933],
  body: "#f2deb9",
  accent: "#e59525",
  mark: "dots",
  detail:
    "color=mix(color,vec3(0.094,0.137,0.188),spot(.033,abs(x-.227+.4*y)));",
  length: 0.05,
  count: 1,
  sites: [21, 24, 29],
  reefRange: [4, 23],
  homeRadius: 0.572,
  cruiseSpeed: 0.063,
  stroke: [0.065, 0.856],
});
