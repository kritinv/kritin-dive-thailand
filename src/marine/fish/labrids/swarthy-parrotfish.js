import { profile } from "./profile.js";

// Dark scale margins and a bright spot above the gill cover. See docs/labrids.md.
export const swarthyParrotfish = profile({
  name: "Swarthy parrotfish",
  scientificName: "Scarus niger",
  form: "beaked",
  height: 1.09,
  width: 1.02,
  stroke: [0.053, 0.558],
  length: 0.31,
  count: 2,
  sites: [6, 12, 14, 16, 18, 19, 38, 39],
  reefRange: [4, 26],
  homeRadius: 2.52,
  cruiseSpeed: 0.298,
  graze: true,
  paint: `
  color=mix(vec3(.192,.408,.298),vec3(.533,.235,.196),smoothstep(-.137,.267,x));
  color*=.59+.41*freckles(p.xy*vec2(22.,18.),.421);
  color=mix(color,lemon,spot(.013,length(p.xy-vec2(.224,.108))));
  if(x>.442)color=vec3(.659,.259,.196);
`,
});
