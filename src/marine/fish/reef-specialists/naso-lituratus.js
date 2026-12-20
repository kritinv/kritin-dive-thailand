import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// https://fishesofaustralia.net.au/home/species/2197
// Regional records and placement limits in docs/reef-specialists.md.
export default reefResident({
  name: "Orangespine unicornfish",
  scientificName: "Naso lituratus",
  fieldMarks:
    "Two orange plates on each side of the tail base, orange lips and a dark dorsal fin with a fine pale edge.",
  length: 0.297,
  count: 3,
  sites: [12, 14, 16, 18],
  reefRange: [5, 22],
  homeRadius: 3.29,
  cruiseSpeed: 0.315,
  build: discFish("tang", 0.176),
  gait: ["reef", 0.068, 0.46, 0.156],
  graze: true,
  paint: `
  vec3 orange=vec3(.976,.394,.102);
  color=mix(vec3(.71,.756,.705),vec3(.293,.343,.367),smoothstep(-.15,.099,y));
  if(x>.23){
    float mask=y+.47*x-.199;
    color=mix(color,ink,smoothstep(-.017,.001,mask));
    color=mix(color,lemon,spot(.009,abs(mask)));
  }
  if(x>.455)color=orange;
  if(skinSection>.5&&skinSection<1.5&&x>-.31){
    if(y>0.)color=mix(ink,ivory,smoothstep(.205,.214,y));
    else color=orange;
  }
  if(x<-.334)color=mix(ivory,ink,spot(.032,abs(x+.392+.40*abs(y))));
  float plates=length(vec2(abs(x+.285)-.027,y*1.35));
  color=mix(color,ink,spot(.032,plates));
  color=mix(color,orange,spot(.018,plates));
  color=eye(color,(p.xy-vec2(.314,.049))/.025);
`,
});
