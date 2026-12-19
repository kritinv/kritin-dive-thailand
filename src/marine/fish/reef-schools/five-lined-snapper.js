import { schoolMember } from "./families.js";

// Five sky blue lines and a rear black spot.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/lutjanidae/top.html
export const lutjanusQuinquelineatus = schoolMember({
  name: "Five-lined snapper",
  scientificName: "Lutjanus quinquelineatus",
  kind: "snapper",
  height: 0.16,
  notch: 0.048,
  length: 0.22,
  count: 10,
  sites: [0, 1, 2, 4, 5, 8, 21, 24, 26, 28, 38, 39],
  reefRange: [4, 27],
  homeRadius: 3.63,
  cruiseSpeed: 0.517,
  stroke: 0.098,
  coast: 0.49,
  paint: `
   color=mix(ivory,lemon,smoothstep(-.14,-.085,y));
   if(!fin&&abs(lineY-.012)<.096)color=mix(color,vec3(.22,.679,.993),spot(.138,abs(fract((lineY-.012)*26.+.5)-.5)));
   color=mix(color,ink,spot(.031,length(p.xy-vec2(-.123,.052))));
`,
});
