import { profile } from "./profile.js";

// Blue beads running along a dark lateral stripe. See docs/labrids.md.
export const pearlySpottedWrasse = profile({
  name: "Pearly-spotted wrasse",
  scientificName: "Halichoeres bicolor",
  form: "rounded",
  height: 0.96,
  width: 0.96,
  stroke: [0.052, 0.554],
  length: 0.12,
  count: 2,
  sites: [13, 15, 17, 19],
  reefRange: [2, 17],
  homeRadius: 1.2,
  cruiseSpeed: 0.243,
  graze: true,
  paint: `
  color=mix(vec3(.965,.886,.745),vec3(.569,.392,.278),smoothstep(-.031,.09,y));
  if(abs(y-.019)<.028)color=mix(ink,vec3(.471,.882,.918),spot(.011,length(vec2(fract(x*23.)-.5,y*23.-.42)/23.)));
  color=mix(color,ink,spot(.016,length(p.xy-vec2(.046,.096))));
`,
});
