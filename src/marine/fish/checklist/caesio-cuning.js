import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 30. See docs/checklist.md.
export default regionalFish({
  name: "Redbelly fusilier",
  scientificName: "Caesio cuning",
  fieldMarks: "A red underside beneath a gray-blue back and yellow tail",
  shape: "fusilier",
  proportions: [0.885, 0.963],
  body: "#e55c44",
  accent: "#7d98aa",
  mark: "back",
  detail:
    "color=mix(color,vec3(0.937,0.773,0.145),1.-smoothstep(-.32,-.27,x));color=mix(lemon,color,smoothstep(-.3,-.102,x-.91*y));",
  length: 0.24,
  count: 29,
  sites: [3, 4, 5, 24, 38, 39],
  reefRange: [8, 29],
  homeRadius: 5.041,
  cruiseSpeed: 0.679,
  stroke: [0.105, 0.263],
});
