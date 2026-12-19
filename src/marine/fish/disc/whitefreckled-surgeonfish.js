import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Pale speckles around the head and a dark pectoral base.
// https://fishbase.org/summary/4746
export const whitefreckledSurgeonfish = reefResident({
  name: "Whitefreckled surgeonfish",
  scientificName: "Acanthurus maculiceps",
  gait: ["reef", 0.075, 0.528, 0.156],
  build: discFish("tang", 0.207),
  length: 0.281,
  count: 2,
  sites: [1, 2, 26],
  reefRange: [6, 28],
  homeRadius: 2.73,
  cruiseSpeed: 0.274,
  graze: true,
  paint: `
  color=mix(vec3(.551,.456,.356),vec3(.323,.244,.152),smoothstep(-.15,.151,y));
  if(x>.139)color=mix(color,ivory,freckles(p.xy*25.,.191));
  color=mix(color,ink,spot(.033,length(p.xy-vec2(.145,-.019))));
  color=eye(color,(p.xy-vec2(.31,.051))/.028);
`,
});
