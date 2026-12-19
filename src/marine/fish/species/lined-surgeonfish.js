import { reefResident, tangBody } from "../fish-families.js";

export const surgeon = reefResident({
  name: "Lined surgeonfish",
  scientificName: "Acanthurus lineatus",
  fieldMarks:
    "Dark edges separate the yellow and blue stripes above a white belly",
  gait: ["reef", 0.063, 0.39, 0.156],
  build: tangBody,
  length: 0.277,
  count: 3,
  graze: true,
  paint: `
  float q=y-.024*sin(x*7.)-.018*cos(y*17.);
  float band=abs(fract(18.*q)-.5);
  color=mix(lemon,ink,spot(.356,band));
  color=mix(color,vec3(.218,.719,.981),spot(.227,band));
  color=mix(ivory,color,smoothstep(-.126,-.087,q));
  if(x<-.33 || skinSection>.5)color=mix(ink,azure,spot(.111,band));
  color=eye(color,(p.xy-vec2(.31,.051))/.032);
`,
});
