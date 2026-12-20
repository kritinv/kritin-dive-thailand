import { reefResident } from "../fish-families.js";
import { catfish } from "./anatomy.js";

// https://fishesofaustralia.net.au/home/species/2766
// Regional records and placement limits in docs/reef-specialists.md.
export default reefResident({
  name: "Striped eel catfish",
  scientificName: "Plotosus lineatus",
  fieldMarks:
    "Small dark juveniles gather in tight schools. Two pale stripes trace the tapering body and four pairs of barbels surround the mouth.",
  length: 0.097,
  count: 46,
  sites: [13, 15, 17, 20, 22, 28],
  reefRange: [3, 17],
  homeRadius: 1.45,
  cruiseSpeed: 0.145,
  build: catfish,
  gait: ["school", 0.157, 0.29, 0.109],
  hovering: true,
  paint: `
  float taper=smoothstep(-.55,.21,x);
  color=mix(vec3(.46,.38,.28), vec3(.13,.087,.069),smoothstep(-.062,-.019,y));
  float edge=abs(abs(y-.007+.065*x*x)-.024*taper);
  if(x>.02||skinSection<.5)color=mix(color,vec3(.97,.894,.74),spot(.006,edge));
  if(x>.36&&y<-.03)color=vec3(.58,.46,.35);
  color=eye(color,(p.xy-vec2(.364,.023))/.018);
`,
});
