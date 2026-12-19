import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 39. See docs/checklist.md.
export default regionalFish({
  name: "Ornate goby",
  scientificName: "Istigobius ornatus",
  fieldMarks: "Brown spots on stone with white flecks",
  shape: "goby",
  proportions: [0.984, 0.929],
  body: "#8e8981",
  accent: "#775439",
  mark: "spots",
  detail:
    "color=mix(color,vec3(0.973,0.957,0.906),freckles(p.xy*vec2(26.,26.),.183));",
  length: 0.09,
  count: 2,
  sites: [8, 20, 29],
  reefRange: [6, 23],
  homeRadius: 0.753,
  cruiseSpeed: 0.085,
  stroke: [0.064, 0.809],
});
