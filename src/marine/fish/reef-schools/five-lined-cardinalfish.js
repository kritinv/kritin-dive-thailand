import { schoolMember } from "./families.js";

// Five dark lines and black dot within yellow tail patch.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/apogonidae/top.html
export const cheilodipterusQuinquelineatus = schoolMember({
  name: "Five-lined cardinalfish",
  scientificName: "Cheilodipterus quinquelineatus",
  kind: "cardinal",
  height: 0.14,
  length: 0.09,
  count: 9,
  sites: [
    0, 1, 3, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 26,
    28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44,
  ],
  reefRange: [2, 22],
  homeRadius: 1.15,
  cruiseSpeed: 0.192,
  stroke: 0.077,
  coast: 0.57,
  paint: `
   color=vec3(.894,.897,.833);
   if(!fin&&abs(lineY)<.121)color=mix(color,ink,spot(.166,abs(fract(lineY*20.+.5)-.5)));
   float ring=length(p.xy-vec2(-.257,.005));
   color=mix(color,lemon,spot(.067,ring));color=mix(color,ink,spot(.025,ring));
`,
});
