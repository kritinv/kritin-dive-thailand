import { reefResident, angelBody } from "../fish-families.js";

export const emperor = reefResident({
  name: "Emperor angelfish",
  scientificName: "Pomacanthus imperator",
  fieldMarks:
    "A black eye mask and alternating blue and yellow stripes on the adult",
  gait: ["reef", 0.067, 0.55, 0.177],
  build: angelBody,
  length: 0.319,
  count: 1,
  paint: `
  float line=abs(fract((y+.178*x-.432*x*x)*21.)-.5);
  color=mix(vec3(.034,.226,.617),lemon,spot(.186,line));
  if(x<-.324 && abs(y)<.127)color=lemon;
  float operculum=abs(x-.168+.34*y);
  float edge=length(vec2(operculum,y*.572));
  if(edge<.094)color=azure;
  if(edge<.083)color=ink;
  if(x>.255-.26*y){
    color=ivory;
    float mask=abs(y+.429*x-.202);
    color=mix(color,azure,spot(.076,mask));
    color=mix(color,ink,spot(.058,mask));
    if(y>.239-.292*x)color=lemon;
  }
  if(skinSection>1.5)color=ink;
  color=eye(color,(p.xy-vec2(.318,.071))/.031);
`,
});
