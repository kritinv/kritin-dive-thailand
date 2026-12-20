import { reefResident } from "../fish-families.js";
import { lionfish } from "./anatomy.js";

// https://fishesofaustralia.net.au/home/species/3210
// Regional records and placement limits in docs/reef-specialists.md.
export default reefResident({
  name: "Zebra lionfish",
  scientificName: "Dendrochirus zebra",
  fieldMarks:
    "Six broad reddish bars, a dark spot low on the gill cover and banded spines above spreading pectoral fans.",
  length: 0.146,
  count: 1,
  sites: [0, 3, 4, 8, 23],
  reefRange: [6, 23],
  homeRadius: 0.81,
  cruiseSpeed: 0.069,
  build: lionfish,
  gait: ["reef", 0.051, 0.73, 0.375],
  hovering: true,
  paint: `
  vec3 umber=vec3(.414,.177,.103);
  vec3 silk=vec3(.937,.833,.688);
  float line=abs(fract((x+.098*y+.157*y*y)*9.2)-.5);
  float bar=max(spot(.202,line),smoothstep(.439,.488,line));
  if(x>.226)bar=spot(.037,abs(x-.326+.39*(y-.062)));
  if(skinSection>1.5){
    float rayAngle=atan(y+.061,.18-x);
    float rays=spot(.079,abs(fract(rayAngle*5.8)-.5));
    bar=max(rays,spot(.158,abs(fract(length(vec2(x-.18,z))*10.)-.5)));
  }
  if(y>.184)bar=spot(.223,abs(fract(y*18.+.16*cos(x*31.))-.5));
  color=mix(silk,umber,bar);
  color=mix(color,ink,spot(.027,length(p.xy-vec2(.226,-.061))));
  color=eye(color,(p.xy-vec2(.326,.062))/.042);
`,
});
