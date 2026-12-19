import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/checklist.md.
export default regionalFish({
  name: "Blue blanquillo",
  scientificName: "Malacanthus latovittatus",
  fieldMarks: "Coal side stripe on ice with blue back",
  shape: "forked",
  proportions: [1.001, 1.032],
  body: "#b3dae3",
  accent: "#262527",
  mark: "stripe",
  detail: "color=mix(color,vec3(0.196,0.490,0.753),smoothstep(.028,.087,y));",
  length: 0.39,
  count: 2,
  sites: [25, 26, 29],
  reefRange: [5, 23],
  homeRadius: 3.244,
  cruiseSpeed: 0.399,
  stroke: [0.08, 0.507],
});
