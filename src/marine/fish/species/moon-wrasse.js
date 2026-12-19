import { reefResident, wrasseBody } from "../fish-families.js";

export const moon = reefResident({
  name: "Moon wrasse",
  scientificName: "Thalassoma lunare",
  fieldMarks:
    "Wavy pink lines across the face and a yellow center to the tail",
  gait: ["wrasse", 0.054, 0.51, 0.132],
  build: wrasseBody,
  length: 0.219,
  count: 3,
  cruiseSpeed: 0.412,
  wideTurns: true,
  paint: `
  vec3 rose=vec3(.859,.233,.462);
  color=mix(vec3(.087,.641,.352),vec3(.088,.544,.71),smoothstep(.136,.331,x));
  if(x>.217){
    float line=abs(fract((y+.201*x+.016*sin(39.*x))*24.)-.5);
    color=mix(color,rose,spot(.156,line));
  }
  if(x<-.311)color=mix(azure,lemon,spot(.063,abs(y)));
  if(skinSection>1.5)color=mix(azure,rose,spot(.046,abs(x-.072)));
  color=eye(color,(p.xy-vec2(.326,.038))/.026);
`,
});
