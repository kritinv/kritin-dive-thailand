import { schoolMember } from "./families.js";

// Several yellow lines on blue flanks.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/caesionidae/03.html
export const caesioVarilineata = schoolMember({
  name: "Variable-lined fusilier",
  scientificName: "Caesio varilineata",
  kind: "fusilier",
  height: 0.118,
  length: 0.26,
  count: 17,
  sites: [0, 1, 2, 3, 4, 5, 8, 20, 23, 24, 25, 27],
  reefRange: [5, 32],
  homeRadius: 5.87,
  cruiseSpeed: 0.852,
  stroke: 0.114,
  coast: 0.34,
  paint: `
   color=mix(ivory,vec3(.19,.516,.794),smoothstep(-.081,.067,y));
   if(!fin&&abs(lineY-.014)<.073)color=mix(color,lemon,spot(.114,abs(fract(lineY*33.)-.5)));
   if(tail)color*=1.-.57*spot(.017,abs(abs(y)+x+.331));
`,
});
