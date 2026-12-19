import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Decorated goby",
  scientificName: "Istigobius decoratus",
  fieldMarks: "Brown spots on taupe with pearl flecks",
  shape: "goby",
  proportions: [1.035, 0.92],
  body: "#a5947a",
  accent: "#775439",
  mark: "spots",
  detail:
    "color=mix(color,vec3(0.851,0.843,0.773),freckles(p.xy*vec2(26.,26.),.183));",
  length: 0.08,
  count: 1,
  sites: [20, 28, 29],
  reefRange: [4, 21],
  homeRadius: 0.642,
  cruiseSpeed: 0.076,
  stroke: [0.064, 0.827],
});
