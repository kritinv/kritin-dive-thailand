import { profile } from "./profile.js";

// Subtle bars, red scale marks and a red tail edge. See docs/labrids.md.
export const tripletailWrasse = profile({
  name: "Tripletail wrasse",
  scientificName: "Cheilinus trilobatus",
  form: "rounded",
  height: 1.56,
  width: 1.4,
  stroke: [0.056, 0.575],
  length: 0.31,
  count: 1,
  sites: [13, 15, 16, 17, 19, 38, 39],
  reefRange: [3, 19],
  homeRadius: 2.42,
  cruiseSpeed: 0.294,
  graze: true,
  paint: `
  color=mix(vec3(.286,.475,.322),vec3(.463,.337,.302),.46+mottling(p.xy*14.));
  if(x<.217)color*=.72+.28*spot(.32,abs(fract(x*7.)-.5));
  color=mix(color,vec3(.761,.231,.180),freckles(p.xy*vec2(21.,12.),.219));
  if(x<-.457)color=vec3(.792,.255,.161);
`,
});
