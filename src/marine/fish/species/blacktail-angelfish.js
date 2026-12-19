import { reefResident, angelBody } from "../fish-families.js";

export const blacktail = reefResident({
  name: "Blacktail angelfish",
  scientificName: "Centropyge eibli",
  fieldMarks:
    "Orange bars on gray sides, a ring around the eye and a black tail",
  gait: ["reef", 0.07, 0.56, 0.177],
  build: angelBody,
  length: 0.214,
  count: 2,
  paint: `
  color=mix(ivory,vec3(.557,.606,.666),smoothstep(-.156,.12,y));
  if(x<.231)color=mix(color,vec3(.886,.49,.119),spot(.129,abs(fract((x-.184*y)*19.)-.5)));
  if(x<-.295 || y>.269+.55*x)color=ink;
  color=mix(color,vec3(.463,.532,.648),smoothstep(.159,.291,x-.08*y));
  color=mix(color,lemon,spot(.05,length(p.xy-vec2(.318,.065))));
  color=eye(color,(p.xy-vec2(.318,.065))/.033);
`,
});
