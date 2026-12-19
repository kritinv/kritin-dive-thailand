import { triggerBody } from "../fish-geometry.js";
import { reefResident } from "../fish-families.js";

// Distinctive mosaic-like scales, high-set eyes and contrasting fin edges.
export const titan = reefResident({
  name: "Titan triggerfish",
  scientificName: "Balistoides viridescens",
  gait: ["trigger", 0.026, 0.56, 0.174],
  build: triggerBody,
  length: 0.536,
  count: 1,
  graze: true,
  paint: `
  float tile=freckles(p.xy*vec2(24.,33.),.432);
  color=mix(vec3(.265,.303,.162),vec3(.679,.642,.303),tile);
  if(x>.175-.262*y)color=vec3(.643,.696,.474);
  if(x<-.253 || (x>.294 && y<-.046))color=ivory;
  if(x>.198 && abs(y+.47*x-.221)<.029)color=ink;
  if(length((p.xy-vec2(.393,.011))*vec2(.26,1.))<.024)color=ink;
  if(x<-.337 || skinSection>.5){
    color=vec3(.883,.626,.184);
    if(x<-.444 || abs(y)>.219 || z>.154)color=ink;
  }
  color=mix(color,ink,spot(.059,length(p.xy-vec2(.202,.111))));
  color=eye(color,(p.xy-vec2(.202,.111))/.027);
`,
});
