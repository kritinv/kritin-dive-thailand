import { triggerBody } from "../fish-geometry.js";
import { reefResident } from "../fish-families.js";

export const orangeTrigger = reefResident({
  name: "Orange-lined triggerfish",
  scientificName: "Balistapus undulatus",
  fieldMarks:
    "Curved orange stripes on a dark body and a black patch near the tail",
  gait: ["trigger", 0.025, 0.47, 0.174],
  build: triggerBody,
  length: 0.206,
  count: 1,
  paint: `
  vec3 orange=vec3(.972,.479,.088);
  float curve=x+.679*y+.54*y*y;
  float line=abs(fract(curve*18.)-.5);
  if(x>.2)line=abs(fract((y+.24*x)*32.)-.5);
  color=mix(vec3(.139,.386,.235),orange,spot(.119,line));
  if(x<-.34 || skinSection>.5)color=vec3(.858,.624,.136);
  color=mix(color,ink,spot(.07,length(p.xy+vec2(.259,0.))));
  color=eye(color,(p.xy-vec2(.202,.111))/.031);
`,
});
