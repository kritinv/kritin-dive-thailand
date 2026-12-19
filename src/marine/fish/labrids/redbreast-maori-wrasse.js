import { profile } from "./profile.js";

// Black bars and a vermilion shoulder. See docs/labrids.md.
export const redbreastMaoriWrasse = profile({
  name: "Redbreast Maori wrasse",
  scientificName: "Cheilinus fasciatus",
  form: "rounded",
  height: 1.77,
  width: 1.58,
  stroke: [0.057, 0.582],
  length: 0.29,
  count: 1,
  sites: [6, 12, 13, 14, 16, 18, 38, 39],
  reefRange: [5, 25],
  homeRadius: 2.14,
  cruiseSpeed: 0.279,
  graze: true,
  paint: `
  color=mix(ivory,ink,spot(.276,abs(fract((x+.16*y*y)*8.5)-.5)));
  if(x>.145)color=mix(vec3(.890,.271,.129),vec3(.263,.267,.224),smoothstep(.238,.35,x+.24*y));
  if(x>.26)color=mix(color,vec3(.922,.384,.247),freckles(p.xy*29.,.216));
`,
});
