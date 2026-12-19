import { discFish } from "../fish-geometry.js";
import { reefResident } from "../fish-families.js";

export const brownTang = reefResident({
  name: "Brown tang",
  scientificName: "Zebrasoma scopas",
  gait: ["reef", 0.065, 0.56, 0.141],
  build: discFish("scopas", 0.241),
  length: 0.171,
  count: 3,
  sites: [1, 2, 3, 4, 5, 8, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29],
  reefRange: [3, 19],
  homeRadius: 1.58,
  cruiseSpeed: 0.205,
  graze: true,
  paint: `
  color=mix(vec3(.153,.097,.048),vec3(.769,.609,.238),smoothstep(-.192,.363,x));
  if(x>.039)color=mix(color,vec3(.552,.728,.783),.58*spot(.096,abs(fract((y+.013*sin(32.*x))*37.)-.5)));
  color=mix(color,ink,spot(.041,length(p.xy-vec2(-.207,.004))));
  color=mix(color,ivory,spot(.011,length((p.xy-vec2(-.279,.004))*vec2(.34,1.))));
  color=eye(color,(p.xy-vec2(.266,.078))/.029);
`,
});
