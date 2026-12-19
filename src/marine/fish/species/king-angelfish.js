import { reefResident, angelBody } from "../fish-families.js";
export const kingAngel = reefResident({
  name: "King angelfish",
  scientificName: "Holacanthus passer",
  fieldMarks: "A single white sash behind the gills and a yellow-orange tail",
  gait: ["reef", 0.068, 0.54, 0.177],
  build: angelBody,
  length: 0.296,
  count: 2,
  paint: `
    color=mix(vec3(.044,.111,.261),vec3(.184,.24,.223),smoothstep(-.204,.18,y));
    color+=vec3(.032,.059,.105)*freckles(p.xy*vec2(33.,42.),.361);
    float sash=abs(x-.065-.248*y+.37*y*y);
    color=mix(color,ivory,spot(.037+.041*smoothstep(-.21,.11,y),sash));
    if(skinSection>1.5||x<-.328&&abs(y)<.135)color=lemon;
    else if(skinSection>.5&&y>.19)color=mix(color,vec3(.93,.378,.089),smoothstep(.19,.249,y));
    color=mix(color,azure,spot(.011,abs(y-.155+.53*(x-.26)))*smoothstep(.218,.267,x));
    color=eye(color,(p.xy-vec2(.318,.071))/.032);
 `,
});
