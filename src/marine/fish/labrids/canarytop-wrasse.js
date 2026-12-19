import { profile } from "./profile.js";

// Lemon upper half and white belly. See docs/labrids.md.
export const canarytopWrasse = profile({
  name: "Canarytop wrasse",
  scientificName: "Halichoeres leucoxanthus",
  form: "rounded",
  height: 1.06,
  width: 1.01,
  stroke: [0.052, 0.557],
  length: 0.1,
  count: 2,
  sites: [0, 1, 2, 4, 5, 24, 25, 26],
  reefRange: [11, 31],
  homeRadius: 1.21,
  cruiseSpeed: 0.214,
  graze: true,
  paint: `
  color=mix(ivory,vec3(1.,.812,.035),smoothstep(-.012,.034,y+.13*x*x));
  if(x<-.347)color=lemon;
  color*=.91+.09*freckles(p.xy*32.,.418);
`,
});
