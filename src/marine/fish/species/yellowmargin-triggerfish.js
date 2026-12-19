import { triggerBody } from "../fish-geometry.js";
import { reefResident } from "../fish-families.js";

export const amberTrigger = reefResident({
  name: "Yellowmargin triggerfish",
  scientificName: "Pseudobalistes flavimarginatus",
  fieldMarks: "Yellow fin edges and dark stripes extending behind the eye",
  gait: ["trigger", 0.025, 0.53, 0.174],
  build: triggerBody,
  length: 0.393,
  count: 2,
  graze: true,
  paint: `
  color=mix(vec3(.687,.693,.463),vec3(.85,.578,.416),smoothstep(.159,.421,x));
  if(x<.23)color*=.72+.28*freckles(p.xy*vec2(26.,39.),.451);
  if(x<-.346 || skinSection>.5)color=vec3(.42,.466,.281);
  if(x<-.461 || abs(y)>.236 || z>.158)color=lemon;
  color=eye(color,(p.xy-vec2(.202,.111))/.028);
`,
});
