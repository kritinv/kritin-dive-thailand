import { reefResident, tangBody } from "../fish-families.js";

export const powder = reefResident({
  name: "Powderblue surgeonfish",
  scientificName: "Acanthurus leucosternon",
  fieldMarks:
    "A black face and white chest with a yellow dorsal fin over blue sides",
  gait: ["reef", 0.058, 0.44, 0.156],
  build: tangBody,
  length: 0.21,
  count: 8,
  graze: true,
  paint: `
  color=mix(vec3(.431,.697,.889),vec3(.136,.452,.799),smoothstep(-.155,.093,y));
  if(x>.22+.353*y+2.*y*y)color=ivory;
  if(x>.211-.15*y+1.8*y*y && y>-.093+.252*(x-.306))color=ink;
  if(x<-.331)color=mix(ivory,ink,spot(.026,abs(x+.462+.728*y*y)));
  if(skinSection>.5)color=y>.05?lemon:ivory;
  if(length(vec2((x+.303)*.68,y))<.054)color=lemon;
  color=eye(color,(p.xy-vec2(.31,.051))/.034);
`,
});
