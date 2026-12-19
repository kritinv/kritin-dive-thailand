import { reefResident, tangBody } from "../fish-families.js";

export const convictSurgeonfish = reefResident({
  name: "Convict surgeonfish",
  scientificName: "Acanthurus triostegus",
  gait: ["reef", 0.059, 0.48, 0.156],
  build: tangBody,
  length: 0.16,
  count: 11,
  sites: [8, 20, 21, 25, 28, 29],
  scarce: false,
  paint: `
  color=mix(vec3(.827,.906,.891),vec3(.811,.827,.483),smoothstep(.03,.208,y));
  float bar=abs(fract((x-.309+.14*y*y)*8.26+.5)-.5);
  if(x<.355 && x>-.343)color=mix(color,ink,spot(.097,bar));
  if(x<-.343 || skinSection>1.5)color=vec3(.657,.757,.694);
  color=eye(color,(p.xy-vec2(.305,.062))/.034);
`,
});
