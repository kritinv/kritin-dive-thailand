import { profile } from "./profile.js";

// Yellow throat and eyespots at the rear fin bases. See docs/labrids.md.
export const yellowbreastTamarin = profile({
  name: "Yellowbreast tamarin",
  scientificName: "Anampses twistii",
  form: "rounded",
  height: 1.22,
  width: 1.19,
  stroke: [0.054, 0.563],
  length: 0.14,
  count: 1,
  sites: [1, 2, 3, 8, 21, 24, 25, 27],
  reefRange: [4, 26],
  homeRadius: 1.39,
  cruiseSpeed: 0.25,
  graze: true,
  paint: `
  color=mix(vec3(.325,.224,.180),azure,freckles(p.xy*28.,.186));
  if(y<-.011&&x>.078)color=lemon;
  if(x<-.338)color=vec3(.796,.435,.388);
  float d=length(vec2(x+.169,abs(y)-.099));
  color=mix(color,azure,spot(.026,d));
  color=mix(color,ink,spot(.019,d));
`,
});
