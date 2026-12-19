import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/checklist.md.
export default regionalFish({
  name: "Lagoon damselfish",
  scientificName: "Hemiglyphidodon plagiometopon",
  fieldMarks: "Black back on brown",
  shape: "damsel",
  proportions: [1.004, 0.945],
  body: "#775439",
  accent: "#17151c",
  mark: "back",
  detail: "color=mix(color,ink,spot(.034,length(p.xy-vec2(.13,.036))));",
  length: 0.12,
  count: 2,
  sites: [4, 20, 24],
  reefRange: [5, 22],
  homeRadius: 1.992,
  cruiseSpeed: 0.277,
  stroke: [0.087, 0.542],
});
