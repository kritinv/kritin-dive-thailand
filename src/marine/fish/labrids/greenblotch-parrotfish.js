import { profile } from "./profile.js";

// Male with green scale centres, pink edges and a two-tone cheek. See docs/labrids.md.
export const greenblotchParrotfish = profile({
  name: "Greenblotch parrotfish",
  scientificName: "Scarus quoyi",
  form: "beaked",
  height: 0.95,
  width: 0.94,
  stroke: [0.053, 0.553],
  length: 0.29,
  count: 2,
  sites: [6, 13, 14, 15, 16, 17, 18, 38, 39],
  reefRange: [3, 22],
  homeRadius: 2.23,
  cruiseSpeed: 0.291,
  graze: true,
  paint: `
  color=mix(vec3(.702,.424,.522),vec3(.149,.667,.592),freckles(p.xy*vec2(21.,17.),.432));
  if(x>.184)color=mix(vec3(.588,.361,.729),vec3(.890,.514,.212),smoothstep(-.06,.055,y));
  if(x>.27)color=vec3(.184,.769,.678);
`,
});
