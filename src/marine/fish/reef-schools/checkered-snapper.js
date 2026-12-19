import { schoolMember } from "./families.js";

// Brown lattice and black tail base.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/lutjanidae/06.html
export const lutjanusDecussatus = schoolMember({
  name: "Checkered snapper",
  scientificName: "Lutjanus decussatus",
  kind: "snapper",
  height: 0.144,
  notch: 0.045,
  length: 0.26,
  count: 3,
  sites: [0, 8, 13, 14, 16, 18, 21, 23, 26, 28, 34, 37],
  reefRange: [3, 22],
  homeRadius: 3.68,
  cruiseSpeed: 0.529,
  stroke: 0.098,
  coast: 0.49,
  paint: `
   color=vec3(.917,.842,.684);
   if(!fin){float grid=min(abs(fract((x+.25*y)*9.)-.5),abs(fract(lineY*18.)-.5));color=mix(color,vec3(.379,.213,.124),spot(.131,grid)*smoothstep(-.045,.033,y));}
   color=mix(color,ink,spot(.047,length(p.xy-vec2(-.281,.015))));
`,
});
