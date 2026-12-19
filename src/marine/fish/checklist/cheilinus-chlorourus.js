import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/checklist.md.
export default regionalFish({
  name: "Floral wrasse",
  scientificName: "Cheilinus chlorourus",
  fieldMarks: "Cream flecks on olive",
  shape: "rounded",
  proportions: [0.994, 0.968],
  body: "#787646",
  accent: "#f2deb9",
  mark: "dots",
  detail:
    "if(x>.258)color=mix(color,vec3(.83,.24,.16),freckles(p.xy*29.,.21));",
  length: 0.23,
  count: 1,
  sites: [1, 28, 29],
  reefRange: [4, 21],
  homeRadius: 2.752,
  cruiseSpeed: 0.359,
  stroke: [0.085, 0.555],
});
