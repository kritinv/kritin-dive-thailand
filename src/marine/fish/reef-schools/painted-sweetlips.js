import { schoolMember } from "./families.js";

// Gold dots on a subadult silver body.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/haemulidae/01.html
export const diagrammaPictum = schoolMember({
  name: "Painted sweetlips",
  scientificName: "Diagramma pictum",
  kind: "grunt",
  height: 0.17,
  length: 0.32,
  count: 3,
  sites: [0, 1, 3, 8, 9, 20, 21, 26, 28],
  reefRange: [5, 28],
  homeRadius: 2.71,
  cruiseSpeed: 0.362,
  stroke: 0.088,
  coast: 0.61,
  paint: `
   color=mix(vec3(.766,.829,.838),vec3(.94,.595,.079),freckles(p.xy*vec2(31.,36.),.295));
`,
});
