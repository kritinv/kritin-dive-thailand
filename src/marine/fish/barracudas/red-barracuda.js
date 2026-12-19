import { reefResident } from "../fish-families.js";
import { barracudaBody, face } from "./body.js";

export const redBarracuda = reefResident({
  name: "Red barracuda",
  fieldMarks: "Slender silver body, faint gold stripe and pale tail",
  scientificName: "Sphyraena pinguis",
  gait: ["barracuda", 0.109, 0.76, 0.057],
  build: barracudaBody({
    height: 0.055,
    span: 0.057,
    tail: 0.091,
    firstDorsal: 0.063,
  }),
  length: 0.31,
  count: 15,
  sites: [8, 20, 21, 22, 28, 29],
  reefRange: [4, 20],
  homeRadius: 3.8,
  cruiseSpeed: 0.5,
  period: 0.56,
  schooling: true,
  paint: `
    color=mix(vec3(.951,.962,.963),vec3(.31,.4,.46),smoothstep(-.018,.048,y));
    if(skinSection<.5 && x<.32)
      color=mix(color,vec3(.73,.586,.275),.64*spot(.005,abs(y+.005-.01*x)));
    if(x<-.34)color=vec3(.797,.717,.434);
    ${face(0.019)}
  `,
});
