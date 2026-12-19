import { profile } from "./profile.js";

// Oblique black bands over a pale belly and yellow back. See docs/labrids.md.
export const jansensWrasse = profile({
  name: "Jansen’s wrasse",
  scientificName: "Thalassoma jansenii",
  form: "forked",
  height: 0.97,
  width: 0.96,
  stroke: [0.052, 0.43],
  length: 0.15,
  count: 2,
  sites: [1, 2, 3, 4, 5, 21, 24, 25, 26, 27],
  reefRange: [2, 17],
  homeRadius: 2.16,
  cruiseSpeed: 0.367,
  graze: true,
  paint: `
  color=mix(ivory,lemon,smoothstep(.013,.083,y));
  if(x>-.31)color=mix(color,ink,spot(.209,abs(fract((x-.42*y)*8.6)-.5))*smoothstep(-.064,.01,y));
`,
});
