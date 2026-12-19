import { schoolMember } from "./families.js";

// Silvery body, rows of dark points and dorsal spot.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/holocentridae/03.html
export const neoniphonSammara = schoolMember({
  name: "Sammara squirrelfish",
  scientificName: "Neoniphon sammara",
  kind: "squirrel",
  height: 0.134,
  length: 0.22,
  count: 4,
  sites: [0, 3, 8, 9, 20, 21, 22, 23, 26, 28, 38, 39],
  reefRange: [3, 27],
  homeRadius: 1.84,
  cruiseSpeed: 0.264,
  stroke: 0.082,
  coast: 0.55,
  paint: `
   color=mix(ivory,vec3(.71,.251,.183),freckles(p.xy*vec2(34.,28.),.301));
   color=mix(color,vec3(.738,.207,.14),spot(.007,abs(lineY-.019)));
   if(skinSection>.5&&y>.109)color=mix(color,ink,spot(.038,length(p.xy-vec2(.149,.146))));
`,
});
