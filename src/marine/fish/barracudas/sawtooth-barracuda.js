import { reefResident } from "../fish-families.js";
import { barracudaBody, face } from "./body.js";

export const sawtoothBarracuda = reefResident({
  name: "Sawtooth barracuda",
  fieldMarks: "Dark chevrons on a brown back and trailing fin rays",
  scientificName: "Sphyraena putnamae",
  gait: ["barracuda", 0.102, 0.84, 0.065],
  build: barracudaBody({
    height: 0.065,
    span: 0.065,
    tail: 0.123,
    trailing: true,
  }),
  length: 0.67,
  count: 14,
  sites: [20, 28, 29],
  reefRange: [4, 19],
  homeRadius: 4.9,
  cruiseSpeed: 0.66,
  period: 0.88,
  pursuit: true,
  schooling: true,
  paint: `
    color=mix(vec3(.914,.942,.931),vec3(.267,.223,.201),smoothstep(-.02,.057,y));
    if(skinSection<.5 && x<.233 && x>-.318){
      float v=abs(fract((x-.63*abs(y-.004))*34.)-.5);
      color*=1.-.68*smoothstep(-.043,-.02,y)*spot(.207,v);
    }
    if(x<-.338)color=vec3(.075,.096,.109);
    ${face(0.017)}
  `,
});
