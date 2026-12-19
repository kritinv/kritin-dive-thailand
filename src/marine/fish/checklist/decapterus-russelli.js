import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/checklist.md.
export default regionalFish({
  name: "Indian scad",
  scientificName: "Decapterus russelli",
  fieldMarks: "Slate back on ice with yellow tail",
  shape: "fusilier",
  proportions: [0.855, 1.042],
  body: "#b3dae3",
  accent: "#54647a",
  mark: "back",
  detail:
    "color=mix(color,vec3(0.969,0.827,0.243),1.-smoothstep(-.32,-.27,x));",
  length: 0.18,
  count: 23,
  sites: [0, 1, 2, 5],
  reefRange: [8, 31],
  homeRadius: 5.453,
  cruiseSpeed: 0.622,
  stroke: [0.103, 0.275],
});
