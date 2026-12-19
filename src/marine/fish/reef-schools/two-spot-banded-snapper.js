import { schoolMember } from "./families.js";

// Dark central stripe and two pearly dorsal spots.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/lutjanidae/top.html
export const lutjanusBiguttatus = schoolMember({
  name: "Two-spot banded snapper",
  scientificName: "Lutjanus biguttatus",
  kind: "snapper",
  height: 0.132,
  notch: 0.09,
  length: 0.19,
  count: 9,
  sites: [0, 2, 5, 22, 24, 26],
  reefRange: [6, 25],
  homeRadius: 3.59,
  cruiseSpeed: 0.508,
  stroke: 0.098,
  coast: 0.49,
  paint: `
   color=mix(ivory,vec3(.42,.406,.322),smoothstep(-.064,.097,y));
   if(tail) color=vec3(.97,.826,.217);
   if(!fin){
    color=mix(color,vec3(.24,.17,.102),spot(.022,abs(lineY-.025)));
    color=mix(color,ivory,spot(.021,min(length(p.xy-vec2(.094,.096)),length(p.xy-vec2(-.119,.071)))));
   }
`,
});
