import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/checklist.md.
export default regionalFish({
  name: "Rockmover wrasse",
  scientificName: "Novaculichthys taeniourus",
  fieldMarks: "Cream spots on olive with black shoulder band",
  shape: "rounded",
  proportions: [0.956, 1.016],
  body: "#787646",
  accent: "#f2deb9",
  mark: "spots",
  detail:
    "color=mix(color,vec3(0.090,0.082,0.110),spot(.033,abs(x-.227+.4*y)));color=mix(color,ivory,spot(.045,abs(x+.305)));",
  length: 0.21,
  count: 2,
  sites: [20, 24, 25],
  reefRange: [4, 23],
  homeRadius: 2.155,
  cruiseSpeed: 0.356,
  stroke: [0.089, 0.527],
});
