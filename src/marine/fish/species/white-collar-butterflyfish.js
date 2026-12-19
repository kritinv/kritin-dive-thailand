import { reefResident, butterflyBody } from "../fish-families.js";

export const collar = reefResident({
  name: "White-collar butterflyfish",
  scientificName: "Chaetodon collare",
  fieldMarks:
    "A white band behind the eye and a red patch at the base of the tail",
  gait: ["reef", 0.07, 0.55, 0.141],
  build: butterflyBody,
  length: 0.158,
  count: 7,
  paint: `
  color=mix(vec3(.176,.147,.133),vec3(.928,.762,.413),freckles(p.xy*32.,.285)*.86);
  if(x>.151-.091*y)color=ivory;
  if(x>.242-.091*y)color=ink;
  if(x>.361-.081*y)color=ivory;
  if(x>.402)color=ink;
  if(x<-.258)color=ink;
  if(x<-.316)color=vec3(.882,.193,.104);
  if(x<-.452)color=ivory;
  color=eye(color,(p.xy-vec2(.302,.068))/.036);
`,
});
