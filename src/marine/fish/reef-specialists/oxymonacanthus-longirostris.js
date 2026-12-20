import { reefResident } from "../fish-families.js";
import { filefish } from "./anatomy.js";

// https://fishesofaustralia.net.au/home/species/812
// Regional records and placement limits in docs/reef-specialists.md.
export default reefResident({
  name: "Harlequin filefish",
  scientificName: "Oxymonacanthus longirostris",
  fieldMarks:
    "Look for a beak-like snout, rows of golden dashes on blue-green sides and a black dot on the tail.",
  length: 0.084,
  count: 2,
  sites: [2, 20, 24, 25, 28],
  reefRange: [3, 18],
  homeRadius: 0.69,
  cruiseSpeed: 0.092,
  build: filefish(true),
  gait: ["trigger", 0.025, 0.54, 0.116],
  graze: true,
  paint: `
  vec3 gold=vec3(1.,.647,.036);
  color=mix(vec3(.312,.82,.76),vec3(.122,.46,.44),smoothstep(-.084,.111,y));
  if(skinSection<.5){
    vec2 tile=vec2(x*14.,(y+.012*sin(x*13.))*27.);
    float dash=length((fract(tile)-.5)*vec2(.84,1.));
    color=mix(color,gold,spot(.31,dash));
    if(x>.296)color=mix(color,gold,spot(.008,abs(y+.022)));
  }else color=mix(color,lemon,.49);
  if(x<-.344)color=mix(vec3(.47,.68,.562),ink,spot(.032,length(p.xy-vec2(-.419,.016))));
  color=eye(color,(p.xy-vec2(.195,.043))/.024);
`,
});
