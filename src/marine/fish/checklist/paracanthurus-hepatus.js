import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/checklist.md.
export default regionalFish({
  name: "Palette surgeonfish",
  scientificName: "Paracanthurus hepatus",
  fieldMarks: "A black curved patch and a bright yellow tail on a blue body",
  shape: "tang",
  proportions: [1.026, 1.011],
  body: "#215cbc",
  accent: "#17151c",
  mark: "saddle",
  detail:
    "color=mix(color,vec3(0.969,0.827,0.243),1.-smoothstep(-.32,-.27,x));float arch=y-.087+.55*x*x;color=mix(color,ink,spot(.029,abs(arch)));color=mix(color,lemon,1.-smoothstep(-.279,-.202,x+.86*abs(y)));",
  length: 0.17,
  count: 5,
  sites: [8, 22, 29],
  reefRange: [4, 19],
  homeRadius: 2.633,
  cruiseSpeed: 0.295,
  stroke: [0.081, 0.539],
});
