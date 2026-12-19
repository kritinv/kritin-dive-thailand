import { reefResident } from "../fish-families.js";
import { barracudaBody, face } from "./body.js";

export const greatBarracuda = reefResident({
  name: "Great barracuda",
  fieldMarks:
    "Dark spots below the lateral line and a black, white-tipped tail",
  scientificName: "Sphyraena barracuda",
  gait: ["barracuda", 0.113, 0.97, 0.084],
  build: barracudaBody({
    height: 0.075,
    span: 0.084,
    tail: 0.123,
    scalloped: true,
  }),
  length: 1.13,
  count: 1,
  sites: [0, 1, 2, 3, 4, 5, 6, 7, 8, 11, 12, 16, 18, 20, 21, 23, 24, 26, 27],
  reefRange: [5, 32],
  homeRadius: 6.4,
  cruiseSpeed: 0.45,
  period: 1.24,
  hovering: true,
  hunting: true,
  paint: `
    color=mix(vec3(.9,.94,.92),vec3(.12,.23,.25),smoothstep(-.02,.068,y));
    if(skinSection<.5 && x<.221){
      float slant=fract((x-.74*y)*29.+.3*hueShift);
      color*=1.-.52*smoothstep(.004,.018,y)*spot(.177,abs(slant-.5));
      if(x<.035 && y<.005){
        float cell=x*16.+hueShift;
        float seed=hashSpot(vec2(floor(cell),hueShift));
        vec2 blot=vec2((fract(cell)-.5)*.043,y+.013+.012*seed);
        color=mix(color,ink,spot(.004+.009*seed,length(blot)));
      }
    }
    if(x<-.339 && skinSection>.5)
      color=mix(ink,ivory,smoothstep(.093,.106,abs(y)));
    ${face(0.017)}
  `,
});
