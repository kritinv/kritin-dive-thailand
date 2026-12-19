import { schoolMember } from "./families.js";

// Bold irregular black spots and yellow fin margins.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/haemulidae/04.html
export const plectorhinchusMacrospilus = schoolMember({
  name: "Large-spotted sweetlips",
  scientificName: "Plectorhinchus macrospilus",
  kind: "grunt",
  height: 0.17,
  length: 0.35,
  count: 2,
  sites: [1, 3, 4, 8, 23, 24, 26],
  reefRange: [8, 28],
  homeRadius: 2.75,
  cruiseSpeed: 0.371,
  stroke: 0.088,
  coast: 0.61,
  paint: `
   color=fin?vec3(.948,.767,.244):vec3(.887,.872,.819);
   color=mix(color,ink,freckles(p.xy*vec2(8.1,9.2),.319)*smoothstep(-.158,-.092,y));
`,
});
