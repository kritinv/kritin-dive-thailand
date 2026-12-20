import { reefResident } from "../fish-families.js";
import { cowfish } from "./anatomy.js";

// https://fishesofaustralia.net.au/home/species/837
// Regional records and placement limits in docs/reef-specialists.md.
export default reefResident({
  name: "Longhorn cowfish",
  scientificName: "Lactoria cornuta",
  fieldMarks:
    "Long paired horns project ahead of the eyes. A second pair points backwards low on the spotted shell.",
  length: 0.212,
  count: 1,
  sites: [8, 20, 21, 28],
  reefRange: [4, 19],
  homeRadius: 1.32,
  cruiseSpeed: 0.123,
  build: cowfish,
  gait: ["boxfish", 0.016, 0.75, 0.243],
  hovering: true,
  paint: `
  color=mix(vec3(1.,.892,.427),vec3(.683,.693,.214),smoothstep(-.138,.205,y));
  if(x<.4&&x>-.19)color=mix(color,vec3(.459,.851,.978),freckles(p.xy*vec2(11.,13.),.167));
  if(skinSection>.5||x<-.31)color=mix(color,ivory,.366);
  color=eye(color,(p.xy-vec2(.307,.079))/.043);
`,
});
