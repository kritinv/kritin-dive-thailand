import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 26. See docs/checklist.md.
export default regionalFish({
  name: "Slender grouper",
  scientificName: "Anyperodon leucogrammicus",
  fieldMarks: "Rust flecks on sage with white stripes",
  shape: "hind",
  proportions: [1.063, 1.082],
  body: "#809d8a",
  accent: "#b85f39",
  mark: "dots",
  detail:
    "color=mix(color,vec3(0.973,0.957,0.906),spot(.138,abs(fract(y*15.-.57*x)-.5)));",
  length: 0.41,
  count: 1,
  sites: [20, 21, 24, 38, 39],
  reefRange: [6, 28],
  homeRadius: 2.769,
  cruiseSpeed: 0.442,
  stroke: [0.085, 0.527],
});
