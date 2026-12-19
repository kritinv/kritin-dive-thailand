import { schoolMember } from "./families.js";

// Brown upper flank with spot on lateral line.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/lutjanidae/18.html
export const lutjanusRussellii = schoolMember({
  name: "Russell's snapper",
  scientificName: "Lutjanus russellii",
  kind: "snapper",
  height: 0.165,
  notch: 0.03,
  length: 0.28,
  count: 5,
  sites: [
    0, 6, 7, 9, 10, 11, 12, 13, 18, 21, 30, 32, 33, 34, 35, 36, 37, 40, 41, 42,
    44,
  ],
  reefRange: [5, 29],
  homeRadius: 3.71,
  cruiseSpeed: 0.535,
  stroke: 0.098,
  coast: 0.49,
  paint: `
   color=mix(vec3(.927,.798,.727),vec3(.528,.398,.279),smoothstep(-.112,.146,y));
   if(!fin)color*=1.-.173*spot(.103,abs(fract(lineY*25.)-.5));
   color=mix(color,ink,spot(.036,length(p.xy-vec2(-.094,.038))));
`,
});
