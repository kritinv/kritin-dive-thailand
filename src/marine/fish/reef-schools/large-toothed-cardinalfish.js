import { schoolMember } from "./families.js";

// Numerous fine black stripes and a dark peduncle.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/apogonidae/top.html
export const cheilodipterusMacrodon = schoolMember({
  name: "Large-toothed cardinalfish",
  scientificName: "Cheilodipterus macrodon",
  kind: "cardinal",
  height: 0.136,
  length: 0.15,
  count: 4,
  sites: [
    0, 3, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20, 21, 22, 23, 26, 28,
    30, 31, 32, 34, 35, 36, 38, 39, 40, 41, 42, 44,
  ],
  reefRange: [3, 26],
  homeRadius: 1.23,
  cruiseSpeed: 0.21,
  stroke: 0.077,
  coast: 0.57,
  paint: `
   color=vec3(.886,.829,.761);
   if(!fin)color=mix(color,ink,spot(.18,abs(fract(lineY*39.)-.5)));
   color=mix(color,ink,spot(.034,length(p.xy-vec2(-.267,.005))));
`,
});
