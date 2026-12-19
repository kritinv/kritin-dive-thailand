import { profile } from "./profile.js";

// Rows of blue spots and a yellow pectoral margin. See docs/labrids.md.
export const duskyWrasse = profile({
  name: "Dusky wrasse",
  scientificName: "Halichoeres marginatus",
  form: "rounded",
  height: 1.08,
  width: 1.14,
  stroke: [0.053, 0.558],
  length: 0.14,
  count: 1,
  sites: [12, 13, 14, 16, 18, 19],
  reefRange: [3, 18],
  homeRadius: 1.62,
  cruiseSpeed: 0.291,
  graze: true,
  paint: `
  color=mix(vec3(.447,.455,.322),vec3(.216,.396,.282),smoothstep(-.08,.103,y));
  color=mix(color,vec3(.392,.722,.937),freckles(p.xy*vec2(39.,28.),.257));
  if(skinSection>1.5)color=mix(azure,lemon,smoothstep(.086,.132,z));
  if(x<-.38)color=vec3(.255,.584,.412);
`,
});
