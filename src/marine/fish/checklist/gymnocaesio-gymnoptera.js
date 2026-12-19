import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 30. See docs/checklist.md.
export default regionalFish({
  name: "Slender fusilier",
  scientificName: "Gymnocaesio gymnoptera",
  fieldMarks: "Yellow side stripe on silver with mint back",
  shape: "fusilier",
  proportions: [0.869, 0.984],
  body: "#b9c7ce",
  accent: "#f7d33e",
  mark: "stripe",
  detail: "color=mix(color,vec3(0.357,0.741,0.698),smoothstep(.028,.087,y));",
  length: 0.14,
  count: 34,
  sites: [2, 5, 24, 26],
  reefRange: [8, 29],
  homeRadius: 4.654,
  cruiseSpeed: 0.462,
  stroke: [0.103, 0.302],
});
