import { reefResident, parrotBody } from "../fish-families.js";

export const redlip = reefResident({
  name: "Redlip parrotfish",
  scientificName: "Scarus rubroviolaceus",
  fieldMarks: "Terminal males are green with pink edging on the scales",
  gait: ["wrasse", 0.051, 0.54, 0.178],
  build: parrotBody,
  length: 0.423,
  count: 3,
  graze: true,
  paint: `
  color=mix(vec3(.14,.726,.493),vec3(.059,.316,.327),smoothstep(-.164,.148,x));
  if(x<.214)color+=vec3(.162,.084,.023)*freckles(p.xy*24.,.432);
  color=mix(color,vec3(.071,.798,.679),spot(.011,abs(abs(y+.17*x-.027)-.032))*smoothstep(.189,.265,x));
  if(x<-.326 || skinSection>.5)color=mix(azure,vec3(.189,.752,.449),.5+.5*sin(286.*x));
  if(x>.445)color=vec3(.918,.316,.291);
  if(x>.483)color=ivory;
  color=eye(color,(p.xy-vec2(.323,.045))/.025);
`,
});
