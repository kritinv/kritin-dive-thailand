import { profile } from "./profile.js";

// Rose spots, brown tail saddle and angled tail marks. See docs/labrids.md.
export const leopardHind = profile({
  name: "Leopard hind",
  scientificName: "Cephalopholis leopardus",
  form: "hind",
  height: 1.09,
  width: 0.98,
  stroke: [0.077, 0.813],
  length: 0.18,
  count: 1,
  sites: [0, 1, 2, 3, 5, 24, 25, 26],
  reefRange: [6, 31],
  homeRadius: 1.01,
  cruiseSpeed: 0.134,
  graze: false,
  hovering: true,
  paint: `
  color=mix(vec3(.859,.612,.471),vec3(.702,.212,.192),freckles(p.xy*29.,.205));
  color=mix(color,vec3(.475,.192,.145),spot(.036,length(p.xy-vec2(-.274,.062))));
  if(x<-.341)color=mix(color,vec3(.498,.161,.149),spot(.012,abs(abs(y)-.024+.46*(x+.339))));
`,
});
