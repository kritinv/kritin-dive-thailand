import { schoolMember } from "./families.js";

// Six broad bars, black saddle.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/pomacentridae/03.html
export const abudefdufSordidus = schoolMember({
  name: "Blackspot sergeant",
  scientificName: "Abudefduf sordidus",
  kind: "damsel",
  height: 0.201,
  length: 0.13,
  count: 4,
  sites: [8, 20, 21, 22, 26, 27, 28, 29],
  reefRange: [1, 11],
  homeRadius: 1.26,
  cruiseSpeed: 0.218,
  stroke: 0.086,
  coast: 0.52,
  paint: `
   color=mix(vec3(.774,.765,.652),vec3(.308,.221,.164),spot(.311,abs(fract((x-.32+.1*y)*9.)-.5)));
   if(tail)color=vec3(.674,.72,.652);
   color=mix(color,ink,spot(.031,length(p.xy-vec2(-.235,.062))));
`,
});
