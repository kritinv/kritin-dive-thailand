import { reefResident } from "../fish-families.js";
import { barracudaBody, face } from "./body.js";

export const bigeyeBarracuda = reefResident({
  name: "Bigeye barracuda",
  fieldMarks: "Large eye, black spot at the pectoral fin and white fin tips",
  scientificName: "Sphyraena forsteri",
  gait: ["barracuda", 0.089, 0.89, 0.069],
  build: barracudaBody({ height: 0.066, span: 0.069, tail: 0.106 }),
  length: 0.53,
  count: 7,
  sites: [0, 1, 2, 3, 4, 5, 8, 20, 21, 22, 23, 24, 25, 26, 27],
  reefRange: [5, 29],
  homeRadius: 4.5,
  cruiseSpeed: 0.56,
  period: 0.8,
  pursuit: true,
  schooling: true,
  paint: `
    color=mix(vec3(.906,.95,.974),vec3(.2,.35,.32),smoothstep(-.021,.051,y));
    color=mix(color,ink,spot(.012,length(p.xy-vec2(.213,.003))));
    if(skinSection>.5 && x<-.13 && x>-.307)
      color=mix(vec3(.29,.43,.39),ivory,smoothstep(.063,.076,abs(y)));
    if(x<-.342)color*=vec3(.61,.64,.56);
    ${face(0.023)}
  `,
});
