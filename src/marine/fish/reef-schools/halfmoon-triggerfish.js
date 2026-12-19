import { schoolMember } from "./families.js";

// Yellow-green cheek crescent and white tail seam.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/balistidae/09.html
export const sufflamenChrysopterum = schoolMember({
  name: "Halfmoon triggerfish",
  scientificName: "Sufflamen chrysopterum",
  kind: "trigger",
  height: 0.204,
  length: 0.2,
  count: 1,
  sites: [0, 1, 3, 4, 8, 20, 21, 23, 24, 26, 27, 28],
  reefRange: [3, 26],
  homeRadius: 3.0,
  cruiseSpeed: 0.406,
  stroke: 0.026,
  coast: 0.43,
  paint: `
   color=mix(vec3(.571,.401,.231),vec3(.243,.161,.122),smoothstep(-.18,.15,y));
   color=mix(color,vec3(.909,.849,.232),spot(.015,abs(x-.186-.91*y*y))*smoothstep(-.149,-.056,y));
   if(tail)color=mix(vec3(.774,.547,.237),ivory,spot(.012,abs(x+.49-2.04*y*y)));
`,
});
