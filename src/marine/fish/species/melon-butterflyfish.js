import { discFish } from "../fish-geometry.js";
import { reefResident } from "../fish-families.js";

export const melonButterflyfish = reefResident({
  name: "Melon butterflyfish",
  scientificName: "Chaetodon trifasciatus",
  gait: ["reef", 0.064, 0.58, 0.141],
  build: discFish("butterfly", 0.252),
  length: 0.126,
  count: 2,
  sites: [1, 2, 3, 20, 21, 24, 25, 26, 27, 28, 29],
  reefRange: [2, 16],
  homeRadius: 1.17,
  cruiseSpeed: 0.167,
  graze: true,
  paint: `
  color=mix(vec3(1.,.842,.467),vec3(.71,.77,.876),smoothstep(-.178,.172,y));
  float bar=abs(fract((y-.189*x)*24.)-.5);
  color=mix(color,vec3(.44,.29,.49),spot(.092,bar));
  if(abs(x-.321+.279*y)<.055||abs(y)+.96*x*x>.224)color=lemon;
  if(abs(x-.321+.279*y)<.038||abs(abs(y)+.96*x*x-.233)<.019)color=ink;
  if(y<-.218) color=vec3(.932,.313,.103);
  if(x<-.283)color=lemon;
  color=eye(color,(p.xy-vec2(.307,.067))/.031);
`,
});
