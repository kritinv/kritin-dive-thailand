import { reefResident, roundtailFish } from "../fish-families.js";

export const blackspotTusk = reefResident({
  name: "Blackspot tuskfish",
  scientificName: "Choerodon schoenleinii",
  gait: ["wrasse", 0.041, 0.62, 0.173],
  build: roundtailFish("tusk"),
  length: 0.424,
  count: 1,
  paint: `
  vec3 lagoon=vec3(.077,.641,.864);
  color=mix(vec3(.836,.795,.432),vec3(.157,.417,.344),smoothstep(-.112,.157,y));
  vec2 row=vec2(x+.215*y,y+.042*x*x)*vec2(24.,39.);
  color=mix(color,lagoon,.78*freckles(row,.239));
  if(x>.191){
    float cheek=abs(fract((y-.313*x+.13*sin(x*5.))*28.)-.5);
    color=mix(color,lagoon,spot(.106,cheek));
  }
  if(x<-.345 || skinSection>.5)color=mix(vec3(.32,.457,.231),lagoon,freckles(p.xy*32.,.25));
  color=mix(color,ink,spot(.032,length(p.xy-vec2(-.115,.128))));
  if(x>.475 && z>.024)color=lagoon;
  color=eye(color,(p.xy-vec2(.316,.066))/.027);
`,
});
