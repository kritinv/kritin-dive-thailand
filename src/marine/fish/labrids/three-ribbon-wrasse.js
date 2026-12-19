import { profile } from "./profile.js";

// Three pale blue flank ribbons and a shorter head stripe. See docs/labrids.md.
export const threeRibbonWrasse = profile({
  name: "Three-ribbon wrasse",
  scientificName: "Stethojulis trilineata",
  form: "rounded",
  height: 0.91,
  width: 0.93,
  stroke: [0.051, 0.552],
  length: 0.12,
  count: 3,
  sites: [13, 15, 17, 19],
  reefRange: [2, 14],
  homeRadius: 1.6,
  cruiseSpeed: 0.322,
  graze: true,
  paint: `
  color=mix(vec3(.812,.678,.506),vec3(.200,.525,.431),smoothstep(-.06,.053,y));
  float arc=y+.077*x*x-.024*x;
  float ribbon=min(abs(arc),abs(abs(arc)-.042));
  if(x>.125)ribbon=min(ribbon,abs(y-.068));
  color=mix(color,vec3(.671,.929,1.),spot(.005,ribbon));
`,
});
