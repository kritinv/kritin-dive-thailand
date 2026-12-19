import { profile } from "./profile.js";

// Diagonal cheek bands and a rose belly. See docs/labrids.md.
export const cheeklinedWrasse = profile({
  name: "Cheeklined wrasse",
  scientificName: "Oxycheilinus digramma",
  form: "rounded",
  height: 1.43,
  width: 1.34,
  stroke: [0.055, 0.57],
  length: 0.22,
  count: 1,
  sites: [12, 13, 14, 15, 16, 18, 19],
  reefRange: [4, 23],
  homeRadius: 1.9,
  cruiseSpeed: 0.255,
  graze: true,
  paint: `
  color=mix(vec3(.906,.565,.514),vec3(.451,.580,.518),smoothstep(-.092,.098,y));
  if(x>.159&&y<.033)color=mix(color,vec3(.376,.188,.224),spot(.125,abs(fract((x+y*.76)*37.)-.5)));
  if(x>.451)color=ivory;
  if(x<.146)color*=.85+.15*freckles(p.xy*23.,.41);
`,
});
