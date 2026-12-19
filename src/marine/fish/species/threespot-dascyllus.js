import { reefResident, damselBody } from "../fish-families.js";

export const threeSpot = reefResident({
  name: "Threespot dascyllus",
  scientificName: "Dascyllus trimaculatus",
  gait: ["damsel", 0.071, 0.62, 0.159],
  build: damselBody(true),
  length: 0.067,
  count: 7,
  paint: `
  color=mix(ink,vec3(.157,.198,.262),freckles(p.xy*vec2(29.,24.),.396));
  if(skinSection>.5 || x<-.327)color=ink;
  float shoulder=length((p.xy-vec2(.064,.148))*vec2(.984,1.13));
  float crown=length((p.xz-vec2(.323,0.))*vec2(.863,1.1));
  float bib=min(shoulder,crown+.56*max(0.,.12-y));
  color=mix(color,vec3(.739,.861,.997),spot(.056,bib));
  color=mix(color,ivory,spot(.046,bib));
  color=eye(color,(p.xy-vec2(.349,.062))/.052);
`,
});
