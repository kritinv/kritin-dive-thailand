import { reefResident, butterflyBody } from "../fish-families.js";

export const hongKong = reefResident({
  name: "Wiebel’s butterflyfish",
  scientificName: "Chaetodon wiebeli",
  fieldMarks: "Narrow diagonal brown lines cross the golden sides",
  gait: ["reef", 0.067, 0.62, 0.141],
  build: butterflyBody,
  length: 0.148,
  count: 7,
  paint: `
  color=mix(vec3(1.,.684,.057),ivory,smoothstep(-.06,.354,x));
  float stroke=abs(fract((x-y*.83)*15.)-.5);
  if(x<.179 && x>-.243)color*=1.-.39*spot(.142,stroke);
  if(x>.238-.143*y)color=ink;
  if(x<-.286)color=mix(vec3(.95,.396,.061),ivory,1.-smoothstep(-.472,-.446,x));
  color=eye(color,(p.xy-vec2(.306,.061))/.037);
`,
});
