import { schoolMember } from "./families.js";

// Single fine yellow line over checkered blue.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/caesionidae/09.html
export const pterocaesioTessellata = schoolMember({
  name: "Onestripe fusilier",
  scientificName: "Pterocaesio tessellata",
  kind: "fusilier",
  height: 0.102,
  length: 0.18,
  count: 19,
  sites: [0, 1, 2, 4, 5, 8, 20, 21, 22, 23, 24, 25, 26, 27, 28],
  reefRange: [4, 26],
  homeRadius: 5.76,
  cruiseSpeed: 0.828,
  stroke: 0.114,
  coast: 0.34,
  paint: `
   color=mix(ivory,vec3(.128,.627,.717),smoothstep(-.054,.099,y));
   if(!fin){color+=.134*freckles(p.xy*vec2(32.,39.),.325);color=mix(color,lemon,spot(.008,abs(lineY-.017)));}
   if(tail)color=mix(color,ink,smoothstep(.108,.16,abs(y)));
`,
});
