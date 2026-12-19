import { reefResident, smallWrasse } from "../fish-families.js";

export const sixlineWrasse = reefResident({
  name: "Sixline wrasse",
  scientificName: "Pseudocheilinus hexataenia",
  gait: ["wrasse", 0.048, 0.56, 0.126],
  build: smallWrasse,
  length: 0.07,
  count: 2,
  sites: [0, 4, 5, 8, 20, 21, 22, 23, 25, 28, 29],
  scarce: false,
  paint: `
  color=vec3(.273,.212,.546);
  float offset=y+.111*x*x;
  if(abs(offset)<.086)color=mix(color,vec3(1.,.537,.126),spot(.174,abs(fract(offset*35.)-.5)));
  if(x>.215)color=mix(color,vec3(.887,.382,.176),.832);
  if(x<-.233)color=vec3(.221,.691,.343);
  color=mix(color,ink,spot(.019,length(p.xy-vec2(-.286,.032))));
  color=eye(color,(p.xy-vec2(.314,.028))/.029);
`,
});
