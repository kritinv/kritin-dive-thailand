import { profile } from "./profile.js";

// Pale body with a dark stripe and yellow tail. See docs/labrids.md.
export const yellowtailTubelip = profile({
  name: "Yellowtail tubelip",
  scientificName: "Diproctacanthus xanthurus",
  form: "rounded",
  height: 1.22,
  width: 1.14,
  stroke: [0.053, 0.563],
  length: 0.11,
  count: 2,
  sites: [13, 15, 16, 17],
  reefRange: [2, 15],
  homeRadius: 1.14,
  cruiseSpeed: 0.178,
  graze: false,
  paint: `
  color=mix(ivory,vec3(.471,.522,.529),smoothstep(.046,.111,y));
  color=mix(color,ink,spot(.027,abs(y-.025-.04*x)));
  if(x<-.337)color=lemon;
`,
});
