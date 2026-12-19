import { profile } from "./profile.js";

// Fine pale blue spotting concentrated along the head. See docs/labrids.md.
export const freckledHind = profile({
  name: "Freckled hind",
  scientificName: "Cephalopholis microprion",
  form: "hind",
  height: 1.14,
  width: 1.08,
  stroke: [0.077, 0.817],
  length: 0.19,
  count: 1,
  sites: [13, 15, 16, 17, 19],
  reefRange: [3, 19],
  homeRadius: 1.06,
  cruiseSpeed: 0.139,
  graze: false,
  hovering: true,
  paint: `
  color=mix(vec3(.243,.161,.122),vec3(.525,.341,.220),.48+mottling(p.xy*9.));
  color=mix(color,vec3(.698,.914,.973),freckles(p.xy*39.,.166)*smoothstep(-.047,.183,x));
`,
});
