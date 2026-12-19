import { reefResident } from "../fish-families.js";
import { barracudaBody, face } from "./body.js";

export const pickhandleBarracuda = reefResident({
  name: "Pickhandle barracuda",
  fieldMarks:
    "Angled bars straighten below the midline above a yellow lower tail lobe",
  scientificName: "Sphyraena jello",
  gait: ["barracuda", 0.097, 0.86, 0.074],
  build: barracudaBody({ height: 0.07, span: 0.074, tail: 0.117 }),
  length: 0.74,
  count: 44,
  sites: [0, 1, 2, 4, 5, 6, 7, 8, 12, 13, 16, 18, 20, 21, 22, 23, 26, 27],
  reefRange: [7, 29],
  homeRadius: 7.2,
  cruiseSpeed: 0.83,
  period: 0.94,
  pursuit: true,
  schooling: true,
  paint: `
    color=mix(vec3(.94,.951,.9),vec3(.18,.315,.325),smoothstep(-.027,.065,y));
    if(skinSection<.5 && x<.23 && x>-.32){
      float axe=x-.68*max(.0,y)+.08*min(.0,y);
      float band=abs(fract(axe*36.)-.5);
      color*=1.-.64*smoothstep(-.045,-.016,y)*spot(.164,band);
    }
    if(x<-.335 && skinSection>.5)
      color=mix(vec3(.94,.77,.18),vec3(.61,.59,.25),smoothstep(-.07,.076,y));
    ${face(0.018)}
  `,
});
