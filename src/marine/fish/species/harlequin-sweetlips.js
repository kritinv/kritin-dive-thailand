import { reefResident, gruntBody } from "../fish-families.js";

export const harlequin = reefResident({
  name: "Harlequin sweetlips",
  scientificName: "Plectorhinchus chaetodonoides",
  fieldMarks: "Adults have thick lips and dark brown spots on a pale body",
  gait: ["school", 0.091, 0.59, 0.163],
  build: gruntBody,
  length: 0.358,
  count: 1,
  paint: `
  float dots=freckles(p.xy*vec2(20.,22.),.316);
  color=mix(vec3(.931,.883,.672),vec3(.239,.139,.105),dots*smoothstep(-.142,-.059,y));
  if(x<-.32 || skinSection>.5)color=mix(vec3(.896,.777,.483),ink,dots);
  color=eye(color,(p.xy-vec2(.321,.058))/.029);
`,
});
