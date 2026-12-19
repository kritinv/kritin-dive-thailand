import { schoolMember } from "./families.js";

// Deep red flanks, two pale back spots.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/lutjanidae/05.html
export const lutjanusBohar = schoolMember({
  name: "Two-spot red snapper",
  scientificName: "Lutjanus bohar",
  kind: "snapper",
  height: 0.189,
  notch: 0.047,
  length: 0.49,
  count: 2,
  sites: [1, 2, 3, 4, 5, 24, 25],
  reefRange: [10, 34],
  homeRadius: 4.01,
  cruiseSpeed: 0.598,
  stroke: 0.098,
  coast: 0.49,
  paint: `
   color=mix(vec3(.895,.375,.269),vec3(.306,.113,.081),smoothstep(-.121,.13,y));
   if(!fin){color*=.91+.09*cos(237.*lineY); color=mix(color,ivory,.64*spot(.028,min(length(p.xy-vec2(.08,.134)),length(p.xy-vec2(-.157,.091)))));}
`,
});
