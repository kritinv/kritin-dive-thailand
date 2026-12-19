import { profile } from "./profile.js";

// Red head stippled with orange and sparse pale body patches. See docs/labrids.md.
export const tomatoHind = profile({
  name: "Tomato hind",
  scientificName: "Cephalopholis sonnerati",
  form: "hind",
  height: 1.22,
  width: 1.14,
  stroke: [0.078, 0.819],
  length: 0.35,
  count: 1,
  sites: [0, 2, 4, 5, 23, 24, 26],
  reefRange: [12, 34],
  homeRadius: 1.59,
  cruiseSpeed: 0.173,
  graze: false,
  hovering: true,
  paint: `
  color=mix(vec3(.902,.314,.165),vec3(.957,.686,.533),smoothstep(.261,.433,mottling(p.xy*16.)));
  if(x>.174)color=mix(vec3(.486,.212,.263),vec3(.922,.349,.200),freckles(p.xy*26.,.388));
`,
});
